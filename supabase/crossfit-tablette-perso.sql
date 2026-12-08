-- CrossFit EPS : case « C'est ma tablette, rester connecté » (demande de Gabin, 08/12/2026).
-- Cochée → la session dure 1 an (élève ou professeur). Sinon, inchangé : élève 5 h, professeur 1 mois.
-- À installer APRÈS crossfit-durees.sql. Mêmes signatures de fonctions.

begin;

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
          now() + case when coalesce(p_longue, false) then interval '365 days'
                       when (select admin from public.crossfit_comptes where id = p_compte) then interval '30 days'
                       else interval '5 hours' end);
  update public.crossfit_comptes set derniere_connexion = now(), echecs = 0, bloque_jusqua = null where id = p_compte;
  return v_jeton;
end;
$$;
revoke all on function public.crossfit_ouvrir(uuid, boolean) from public, anon, authenticated;

-- connexion / inscription : le professeur aussi peut cocher la case (avant : « and not v.admin »)
do $$
declare f record; d text; nb int := 0;
begin
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname in ('crossfit_connexion', 'crossfit_inscription') loop
    d := pg_get_functiondef(f.oid);
    if (length(d) - length(replace(d, 'coalesce(p_longue, false) and not v.admin', ''))) / length('coalesce(p_longue, false) and not v.admin') <> 1 then
      raise exception 'texte attendu absent ou en double dans %', f.oid::regprocedure;
    end if;
    nb := nb + 1;
    execute replace(d, 'coalesce(p_longue, false) and not v.admin', 'coalesce(p_longue, false)');
  end loop;
  if nb <> 2 then raise exception 'attendu 2 fonctions, trouvé %', nb; end if;
end $$;

commit;
