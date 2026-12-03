-- Durées de session (demande de Gabin 03/12/2026, comme Gym EPS) : élève déconnecté au bout de 5 h, professeur au bout d'un mois.
-- p_longue (ancienne case « Rester connecté ») est ignoré : la durée dépend seulement du compte.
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
          now() + case when (select admin from public.crossfit_comptes where id = p_compte) then interval '30 days' else interval '5 hours' end);
  update public.crossfit_comptes set derniere_connexion = now(), echecs = 0, bloque_jusqua = null where id = p_compte;
  return v_jeton;
end;
$$;
revoke execute on function public.crossfit_ouvrir(uuid, boolean) from public, anon, authenticated;

-- Sessions d'élèves déjà ouvertes : pas plus de 5 h à partir de maintenant.
update public.crossfit_sessions s set expire = least(s.expire, now() + interval '5 hours')
where not (select c.admin from public.crossfit_comptes c where c.id = s.compte);
