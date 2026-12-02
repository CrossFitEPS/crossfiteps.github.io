-- CrossFit EPS : code PIN de 4 chiffres au lieu d'un mot de passe (demande de Gabin, 02/12/2026, y compris pour son compte
-- professeur). À installer APRÈS crossfit-carnet.sql. Mêmes signatures de fonctions (create or replace suffit).
-- Un PIN n'a que 10 000 valeurs : le verrouillage devient progressif pour qu'on ne puisse pas tous les essayer :
--   élève : 5 échecs → 15 min, 10 → 1 h, 15 et plus → 24 h ;
--   professeur (voit tous les carnets) : 3 échecs → 1 h, 6 et plus → 24 h.
-- Le compteur ne revient à 0 qu'après une connexion réussie (ou un nouveau code donné par le professeur).
-- Les comptes créés avant restent valables avec leur ancien mot de passe jusqu'à ce qu'ils le changent.
-- Relu (architect) le 02/12/2026 : + plafond d'échecs sur 7 jours glissants (20 élève, 8 professeur) qu'une connexion
-- réussie NE remet PAS à 0 (sinon on pourrait recommencer après chaque connexion du titulaire) ; + crossfit_admin_debloquer.
-- Secours (éditeur SQL de Supabase) si le compte professeur est bloqué :
--   update public.crossfit_comptes set echecs = 0, bloque_jusqua = null, echecs_7j = 0, echecs_7j_debut = null where admin;

begin;

alter table public.crossfit_comptes
  add column if not exists echecs_7j int not null default 0,
  add column if not exists echecs_7j_debut timestamptz;

-- durée du blocage après n échecs d'affilée (null = pas de blocage)
create or replace function public.crossfit_blocage(p_echecs int, p_admin boolean) returns interval
language sql immutable set search_path = '' as $$
  select case
    when p_admin then case when p_echecs >= 6 then interval '24 hours' when p_echecs >= 3 then interval '1 hour' end
    else case when p_echecs >= 15 then interval '24 hours' when p_echecs >= 10 then interval '1 hour' when p_echecs >= 5 then interval '15 minutes' end
  end;
$$;
revoke all on function public.crossfit_blocage(int, boolean) from public, anon, authenticated;

create or replace function public.crossfit_pin_ok(p text) returns boolean
language sql immutable set search_path = '' as $$ select coalesce(p, '') ~ '^[0-9]{4}$'; $$;
revoke all on function public.crossfit_pin_ok(text) from public, anon, authenticated;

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
  if not public.crossfit_pin_ok(p_mdp) then raise exception 'le code doit faire 4 chiffres'; end if;
  if public.crossfit_norm(v_prenom) = '' or public.crossfit_norm(v_nom) = '' then raise exception 'prénom et nom obligatoires'; end if;
  v_cle := public.crossfit_norm(v_prenom) || '|' || public.crossfit_norm(v_nom);
  perform pg_advisory_xact_lock(hashtext('crossfit_inscription'));
  if exists (select 1 from public.crossfit_comptes where cle = v_cle) then raise exception 'ce compte existe déjà : connecte-toi'; end if;
  if (select count(*) from public.crossfit_comptes) >= 400 then raise exception 'limite de comptes atteinte, préviens ton professeur'; end if;
  if (select count(*) from public.crossfit_comptes where created_at > now() - interval '1 minute') >= 60 then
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
    perform extensions.crypt(coalesce(p_mdp, ''), extensions.gen_salt('bf', 10));
    return jsonb_build_object('erreur', 'prénom, nom ou code incorrect');
  end if;
  if v.bloque_jusqua is not null and v.bloque_jusqua > now() then
    return jsonb_build_object('erreur', 'trop d’essais : compte bloqué jusqu’à ' || to_char(v.bloque_jusqua at time zone 'Europe/Paris', 'HH24"h"MI') || ' (ou demande à ton professeur)');
  end if;
  if v.mdp <> extensions.crypt(coalesce(p_mdp, ''), v.mdp) then
    update public.crossfit_comptes set
      echecs = echecs + 1,
      echecs_7j = case when echecs_7j_debut is null or echecs_7j_debut < now() - interval '7 days' then 1 else echecs_7j + 1 end,
      echecs_7j_debut = case when echecs_7j_debut is null or echecs_7j_debut < now() - interval '7 days' then now() else echecs_7j_debut end,
      bloque_jusqua = greatest(
        now() + public.crossfit_blocage(echecs + 1, admin),
        case when (case when echecs_7j_debut is null or echecs_7j_debut < now() - interval '7 days' then 1 else echecs_7j + 1 end)
                  >= case when admin then 8 else 20 end
             then coalesce(echecs_7j_debut, now()) + interval '7 days' end)
      where id = v.id;
    return jsonb_build_object('erreur', 'prénom, nom ou code incorrect');
  end if;
  return public.crossfit_reponse(v, public.crossfit_ouvrir(v.id, coalesce(p_longue, false) and not v.admin));
end;
$$;

create or replace function public.crossfit_changer_mdp(p_jeton text, p_ancien text, p_nouveau text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  if not public.crossfit_pin_ok(p_nouveau) then raise exception 'le nouveau code doit faire 4 chiffres'; end if;
  select * into v from public.crossfit_comptes where id = v.id for update;
  if v.bloque_jusqua is not null and v.bloque_jusqua > now() then return jsonb_build_object('erreur', 'trop d’essais : réessaie plus tard'); end if;
  if v.mdp <> extensions.crypt(coalesce(p_ancien, ''), v.mdp) then
    update public.crossfit_comptes set
      echecs = echecs + 1,
      echecs_7j = case when echecs_7j_debut is null or echecs_7j_debut < now() - interval '7 days' then 1 else echecs_7j + 1 end,
      echecs_7j_debut = case when echecs_7j_debut is null or echecs_7j_debut < now() - interval '7 days' then now() else echecs_7j_debut end,
      bloque_jusqua = greatest(
        now() + public.crossfit_blocage(echecs + 1, admin),
        case when (case when echecs_7j_debut is null or echecs_7j_debut < now() - interval '7 days' then 1 else echecs_7j + 1 end)
                  >= case when admin then 8 else 20 end
             then coalesce(echecs_7j_debut, now()) + interval '7 days' end)
      where id = v.id;
    return jsonb_build_object('erreur', 'ancien code incorrect');
  end if;
  update public.crossfit_comptes set mdp = extensions.crypt(p_nouveau, extensions.gen_salt('bf', 10)), echecs = 0, bloque_jusqua = null where id = v.id;
  delete from public.crossfit_sessions where compte = v.id and jeton <> encode(extensions.digest(p_jeton, 'sha256'), 'hex');
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.crossfit_admin_mdp(p_jeton text, p_compte uuid, p_nouveau text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  if not v.admin then raise exception 'réservé au professeur'; end if;
  if not public.crossfit_pin_ok(p_nouveau) then raise exception 'le code doit faire 4 chiffres'; end if;
  update public.crossfit_comptes
    set mdp = extensions.crypt(p_nouveau, extensions.gen_salt('bf', 10)), echecs = 0, bloque_jusqua = null, echecs_7j = 0, echecs_7j_debut = null
    where id = p_compte and not admin;
  if not found then raise exception 'élève introuvable'; end if;
  delete from public.crossfit_sessions where compte = p_compte;
  return jsonb_build_object('ok', true);
end;
$$;

-- débloquer un élève sans changer son code (un camarade a tapé de faux codes)
create or replace function public.crossfit_admin_debloquer(p_jeton text, p_compte uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.crossfit_comptes := public.crossfit_qui(p_jeton);
begin
  if not v.admin then raise exception 'réservé au professeur'; end if;
  update public.crossfit_comptes set echecs = 0, bloque_jusqua = null, echecs_7j = 0, echecs_7j_debut = null
    where id = p_compte and not admin;
  if not found then raise exception 'élève introuvable'; end if;
  return jsonb_build_object('ok', true);
end;
$$;
revoke all on function public.crossfit_admin_debloquer(text, uuid) from public;
grant execute on function public.crossfit_admin_debloquer(text, uuid) to anon, authenticated;

-- droits inchangés pour les fonctions publiques (mêmes signatures) ; on les répète par sécurité
revoke all on function public.crossfit_inscription(text, text, text, boolean), public.crossfit_connexion(text, text, text, boolean),
  public.crossfit_changer_mdp(text, text, text), public.crossfit_admin_mdp(text, uuid, text) from public;
grant execute on function public.crossfit_inscription(text, text, text, boolean), public.crossfit_connexion(text, text, text, boolean),
  public.crossfit_changer_mdp(text, text, text), public.crossfit_admin_mdp(text, uuid, text) to anon, authenticated;

commit;
