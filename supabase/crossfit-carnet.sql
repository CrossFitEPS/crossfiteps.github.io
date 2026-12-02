-- CrossFit EPS : comptes élèves + « Mon carnet de CrossFit » (projet Supabase « Road2Fit », vvsmienmspftdzqykhnt).
-- Demande de Gabin (02/12/2026) : inscription avec prénom + nom (= identifiant) + mot de passe ; chaque élève remplit
-- les pages de son carnet ; le compte « Gabin Guyot » est administrateur et voit tous les carnets depuis le site.
-- Données d'élèves mineurs : tables FERMÉES au public (RLS sans règle), accès seulement par les fonctions ci-dessous,
-- chacune vérifie le jeton de session. Mots de passe hachés (bcrypt), jetons de session stockés hachés (sha256).
-- Rien n'est envoyé ailleurs ; Claude ne lit ces tables que sur demande de Gabin.
-- Relu (architect) le 02/12/2026 : admin donné par un UPDATE manuel (plus de compte réclamable), limites abaissées
-- (base partagée avec Road2Fit, plan gratuit 500 Mo), changement de mot de passe limité + autres sessions fermées,
-- pas de session longue pour l'admin, script en une seule transaction, réponses identiques compte connu / inconnu.
-- Rendre Gabin administrateur APRÈS son inscription sur le site :
--   update public.crossfit_comptes set admin = true where cle = 'gabin|guyot';

begin;

create extension if not exists pgcrypto with schema extensions;

-- ------------------------------------------------------------------ tables
create table if not exists public.crossfit_comptes (
  id uuid primary key default gen_random_uuid(),
  cle text not null unique,                    -- prénom|nom normalisés (minuscules, sans accents)
  prenom text not null,
  nom text not null,
  mdp text not null,                           -- bcrypt
  admin boolean not null default false,
  echecs int not null default 0,               -- mots de passe faux d'affilée
  bloque_jusqua timestamptz,
  created_at timestamptz not null default now(),
  derniere_connexion timestamptz
);

create table if not exists public.crossfit_sessions (
  jeton text primary key,                      -- sha256 (hex) du jeton donné au navigateur
  compte uuid not null references public.crossfit_comptes(id) on delete cascade,
  expire timestamptz not null
);
create index if not exists crossfit_sessions_compte on public.crossfit_sessions(compte);

create table if not exists public.crossfit_pages (
  compte uuid not null references public.crossfit_comptes(id) on delete cascade,
  page text not null,
  donnees jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (compte, page)
);

alter table public.crossfit_comptes enable row level security;
alter table public.crossfit_sessions enable row level security;
alter table public.crossfit_pages enable row level security;
-- aucune règle (policy) : personne ne lit ni n'écrit directement avec la clé publique
revoke all on table public.crossfit_comptes, public.crossfit_sessions, public.crossfit_pages from anon, authenticated;


-- ------------------------------------------------------------------ outils internes (non accessibles depuis le site)
create or replace function public.crossfit_norm(t text) returns text
language sql immutable set search_path = '' as $$
  select btrim(regexp_replace(lower(
    translate(
      regexp_replace(normalize(replace(replace(coalesce(t, ''), 'œ', 'oe'), 'Œ', 'OE'), NFD), '[̀-ͯ]', '', 'g'),
      '''’-|', '    ')
  ), '\s+', ' ', 'g'));
$$;

create or replace function public.crossfit_propre(t text, n int) returns text
language sql immutable set search_path = '' as $$
  select btrim(left(btrim(regexp_replace(coalesce(t, ''), '\s+', ' ', 'g')), n));
$$;

-- ouvre une session : renvoie le jeton (en clair, une seule fois) ; le serveur ne garde que son empreinte
create or replace function public.crossfit_ouvrir(p_compte uuid, p_longue boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare v_jeton text := encode(extensions.gen_random_bytes(32), 'hex');
begin
  delete from public.crossfit_sessions where expire < now();
  -- au plus 10 sessions ouvertes par compte : on supprime les plus anciennes
  delete from public.crossfit_sessions where jeton in (
    select jeton from public.crossfit_sessions where compte = p_compte order by expire desc offset 9);
  insert into public.crossfit_sessions (jeton, compte, expire)
  values (encode(extensions.digest(v_jeton, 'sha256'), 'hex'), p_compte,
          now() + case when p_longue then interval '30 days' else interval '12 hours' end);
  update public.crossfit_comptes set derniere_connexion = now(), echecs = 0, bloque_jusqua = null where id = p_compte;
  return v_jeton;
end;
$$;

-- compte de la session (ou exception)
create or replace function public.crossfit_qui(p_jeton text) returns public.crossfit_comptes
language plpgsql stable security definer set search_path = '' as $$
declare v public.crossfit_comptes;
begin
  if p_jeton is null or p_jeton !~ '^[0-9a-f]{64}$' then raise exception 'session invalide'; end if;
  select c.* into v from public.crossfit_sessions s join public.crossfit_comptes c on c.id = s.compte
  where s.jeton = encode(extensions.digest(p_jeton, 'sha256'), 'hex') and s.expire > now();
  if not found then raise exception 'session expirée : reconnecte-toi'; end if;
  return v;
end;
$$;

create or replace function public.crossfit_reponse(v public.crossfit_comptes, p_jeton text) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('jeton', p_jeton, 'prenom', v.prenom, 'nom', v.nom, 'admin', v.admin);
$$;

-- ------------------------------------------------------------------ fonctions appelées par le site
create or replace function public.crossfit_inscription(p_prenom text, p_nom text, p_mdp text, p_longue boolean default false)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_prenom text := public.crossfit_propre(p_prenom, 40);
  v_nom text := public.crossfit_propre(p_nom, 40);
  v_cle text;
  v public.crossfit_comptes;
begin
  if length(coalesce(p_prenom, '')) > 200 or length(coalesce(p_nom, '')) > 200 then raise exception 'entrée trop longue'; end if;
  if length(v_prenom) < 1 or length(v_nom) < 1 then raise exception 'prénom et nom obligatoires'; end if;
  if length(coalesce(p_mdp, '')) < 4 then raise exception 'mot de passe trop court (4 caractères minimum)'; end if;
  if octet_length(p_mdp) > 72 then raise exception 'mot de passe trop long'; end if;
  if public.crossfit_norm(v_prenom) = '' or public.crossfit_norm(v_nom) = '' then raise exception 'prénom et nom obligatoires'; end if;
  v_cle := public.crossfit_norm(v_prenom) || '|' || public.crossfit_norm(v_nom);
  perform pg_advisory_xact_lock(hashtext('crossfit_inscription'));
  if exists (select 1 from public.crossfit_comptes where cle = v_cle) then raise exception 'ce compte existe déjà : connecte-toi'; end if;
  if (select count(*) from public.crossfit_comptes) >= 400 then raise exception 'limite de comptes atteinte, préviens ton professeur'; end if;
  if (select count(*) from public.crossfit_comptes where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'trop d’inscriptions en même temps, réessaie dans une minute';
  end if;
  insert into public.crossfit_comptes (cle, prenom, nom, mdp)
  values (v_cle, v_prenom, v_nom, extensions.crypt(p_mdp, extensions.gen_salt('bf', 10)))
  returning * into v;
  return public.crossfit_reponse(v, public.crossfit_ouvrir(v.id, coalesce(p_longue, false) and not v.admin));
end;
$$;

create or replace function public.crossfit_connexion(p_prenom text, p_nom text, p_mdp text, p_longue boolean default false)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_cle text;
  v public.crossfit_comptes;
begin
  if length(coalesce(p_prenom, '')) > 200 or length(coalesce(p_nom, '')) > 200 or octet_length(coalesce(p_mdp, '')) > 72 then
    raise exception 'entrée trop longue';
  end if;
  v_cle := public.crossfit_norm(public.crossfit_propre(p_prenom, 40)) || '|' || public.crossfit_norm(public.crossfit_propre(p_nom, 40));
  select * into v from public.crossfit_comptes where cle = v_cle for update;
  if not found then
    perform extensions.crypt(coalesce(p_mdp, ''), extensions.gen_salt('bf', 10));  -- même temps de réponse qu'un compte existant
    return jsonb_build_object('erreur', 'prénom, nom ou mot de passe incorrect');
  end if;
  if v.bloque_jusqua is not null and v.bloque_jusqua > now() then
    return jsonb_build_object('erreur', 'trop d’essais : attends 5 minutes ou demande à ton professeur');
  end if;
  if v.mdp <> extensions.crypt(coalesce(p_mdp, ''), v.mdp) then
    update public.crossfit_comptes
      set echecs = echecs + 1,
          bloque_jusqua = case when echecs + 1 >= 8 then now() + interval '5 minutes' else null end
      where id = v.id;
    return jsonb_build_object('erreur', 'prénom, nom ou mot de passe incorrect');  -- pas d'exception : le compteur d'échecs doit être enregistré
  end if;
  return public.crossfit_reponse(v, public.crossfit_ouvrir(v.id, coalesce(p_longue, false) and not v.admin));
end;
$$;

create or replace function public.crossfit_deconnexion(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if p_jeton ~ '^[0-9a-f]{64}$' then
    delete from public.crossfit_sessions where jeton = encode(extensions.digest(p_jeton, 'sha256'), 'hex');
  end if;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.crossfit_moi(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  return jsonb_build_object('prenom', v.prenom, 'nom', v.nom, 'admin', v.admin);
end;
$$;

-- toutes les pages du carnet de l'élève connecté
create or replace function public.crossfit_carnet(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  return coalesce((select jsonb_object_agg(page, jsonb_build_object('donnees', donnees, 'maj', updated_at))
                   from public.crossfit_pages where compte = v.id), '{}'::jsonb);
end;
$$;

create or replace function public.crossfit_enregistrer(p_jeton text, p_page text, p_donnees jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  if p_page is null or p_page !~ '^[a-z0-9-]{1,40}$' then raise exception 'page inconnue'; end if;
  if p_donnees is null or jsonb_typeof(p_donnees) <> 'object' then raise exception 'données invalides'; end if;
  if pg_column_size(p_donnees) > 8000 then raise exception 'page trop longue'; end if;
  if not exists (select 1 from public.crossfit_pages where compte = v.id and page = p_page)
     and (select count(*) from public.crossfit_pages where compte = v.id) >= 30 then
    raise exception 'trop de pages';
  end if;
  -- plafond global (base partagée avec d'autres applications)
  if (select coalesce(sum(pg_column_size(donnees)), 0) from public.crossfit_pages) > 100000000 then
    raise exception 'espace plein, préviens ton professeur';
  end if;
  insert into public.crossfit_pages (compte, page, donnees) values (v.id, p_page, p_donnees)
  on conflict (compte, page) do update set donnees = excluded.donnees, updated_at = now();
  return jsonb_build_object('ok', true, 'maj', now());
end;
$$;

create or replace function public.crossfit_changer_mdp(p_jeton text, p_ancien text, p_nouveau text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  if length(coalesce(p_nouveau, '')) < 4 or octet_length(p_nouveau) > 72 then raise exception 'mot de passe : 4 caractères minimum'; end if;
  select * into v from public.crossfit_comptes where id = v.id for update;  -- essais en file d'attente
  if v.bloque_jusqua is not null and v.bloque_jusqua > now() then return jsonb_build_object('erreur', 'trop d’essais : attends 5 minutes'); end if;
  if v.mdp <> extensions.crypt(coalesce(p_ancien, ''), v.mdp) then
    update public.crossfit_comptes set echecs = echecs + 1,
      bloque_jusqua = case when echecs + 1 >= 8 then now() + interval '5 minutes' else null end where id = v.id;
    return jsonb_build_object('erreur', 'ancien mot de passe incorrect');
  end if;
  update public.crossfit_comptes set mdp = extensions.crypt(p_nouveau, extensions.gen_salt('bf', 10)), echecs = 0, bloque_jusqua = null where id = v.id;
  -- les autres appareils restés connectés sont déconnectés
  delete from public.crossfit_sessions where compte = v.id and jeton <> encode(extensions.digest(p_jeton, 'sha256'), 'hex');
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.crossfit_deconnexion_partout(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  delete from public.crossfit_sessions where compte = v.id;
  return jsonb_build_object('ok', true);
end;
$$;

-- ------------------------------------------------------------------ administrateur (professeur)
create or replace function public.crossfit_admin_liste(p_jeton text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  if not v.admin then raise exception 'réservé au professeur'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id, 'prenom', c.prenom, 'nom', c.nom, 'cree', c.created_at, 'connexion', c.derniere_connexion,
      'pages', coalesce((select jsonb_object_agg(p.page, jsonb_build_object('donnees', p.donnees, 'maj', p.updated_at))
                         from public.crossfit_pages p where p.compte = c.id), '{}'::jsonb))
      order by c.nom, c.prenom)
    from public.crossfit_comptes c where not c.admin), '[]'::jsonb);
end;
$$;

create or replace function public.crossfit_admin_mdp(p_jeton text, p_compte uuid, p_nouveau text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  if not v.admin then raise exception 'réservé au professeur'; end if;
  if length(coalesce(p_nouveau, '')) < 4 or octet_length(p_nouveau) > 72 then raise exception 'mot de passe : 4 caractères minimum'; end if;
  update public.crossfit_comptes
    set mdp = extensions.crypt(p_nouveau, extensions.gen_salt('bf', 10)), echecs = 0, bloque_jusqua = null
    where id = p_compte and not admin;
  if not found then raise exception 'élève introuvable'; end if;
  delete from public.crossfit_sessions where compte = p_compte;  -- l'élève doit se reconnecter avec le nouveau mot de passe
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.crossfit_admin_supprimer(p_jeton text, p_compte uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  if not v.admin then raise exception 'réservé au professeur'; end if;
  delete from public.crossfit_comptes where id = p_compte and not admin;
  if not found then raise exception 'élève introuvable'; end if;
  return jsonb_build_object('ok', true);
end;
$$;

-- ------------------------------------------------------------------ droits
revoke all on function public.crossfit_norm(text), public.crossfit_propre(text, int), public.crossfit_ouvrir(uuid, boolean),
  public.crossfit_qui(text), public.crossfit_reponse(public.crossfit_comptes, text) from public, anon, authenticated;
revoke all on function public.crossfit_inscription(text, text, text, boolean), public.crossfit_connexion(text, text, text, boolean),
  public.crossfit_deconnexion(text), public.crossfit_moi(text), public.crossfit_carnet(text), public.crossfit_enregistrer(text, text, jsonb),
  public.crossfit_changer_mdp(text, text, text), public.crossfit_deconnexion_partout(text), public.crossfit_admin_liste(text), public.crossfit_admin_mdp(text, uuid, text),
  public.crossfit_admin_supprimer(text, uuid) from public;
grant execute on function public.crossfit_inscription(text, text, text, boolean), public.crossfit_connexion(text, text, text, boolean),
  public.crossfit_deconnexion(text), public.crossfit_moi(text), public.crossfit_carnet(text), public.crossfit_enregistrer(text, text, jsonb),
  public.crossfit_changer_mdp(text, text, text), public.crossfit_deconnexion_partout(text), public.crossfit_admin_liste(text), public.crossfit_admin_mdp(text, uuid, text),
  public.crossfit_admin_supprimer(text, uuid) to anon, authenticated;

commit;
