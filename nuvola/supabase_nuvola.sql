-- =====================================================================
-- NUVOLA DI PAROLE · da eseguire UNA SOLA VOLTA in Supabase:
--   progetto qjrqoznrpkawhlttfmyk → SQL Editor → New query →
--   incolla tutto questo file → Run
-- Si può rieseguire senza perdere i dati.
--
-- Gli studenti inviano parole senza accesso (nessun dato personale:
-- solo l'attività, la parola e l'ora). Nessuno può leggere o modificare
-- la tabella direttamente: si passa solo dalle due funzioni qui sotto.
-- =====================================================================

create table if not exists public.nuvola_parole (
  id        bigint generated always as identity primary key,
  attivita  text not null check (attivita ~ '^[a-z0-9-]{1,40}$'),
  parola    text not null check (char_length(parola) between 1 and 40),
  at        timestamptz not null default now()
);
create index if not exists nuvola_parole_attivita on public.nuvola_parole (attivita, at);

alter table public.nuvola_parole enable row level security;
revoke all on public.nuvola_parole from anon, authenticated;

-- Invio di una parola (chiunque abbia il link)
create or replace function public.nuvola_invia(p_attivita text, p_parola text)
returns void language plpgsql security definer set search_path = public as $$
declare
  w text := lower(regexp_replace(trim(coalesce(p_parola, '')), '\s+', ' ', 'g'));
begin
  if coalesce(p_attivita, '') !~ '^[a-z0-9-]{1,40}$' then
    raise exception 'Attività non valida' using errcode = '22023';
  end if;
  if char_length(w) < 1 or char_length(w) > 40 then
    raise exception 'Scrivi da 1 a 40 caratteri' using errcode = '22023';
  end if;
  -- freni contro invii anomali
  if (select count(*) from nuvola_parole
      where attivita = p_attivita and at > now() - interval '1 minute') >= 1500 then
    raise exception 'Troppe risposte in questo momento: riprova tra poco' using errcode = '22023';
  end if;
  if (select count(*) from nuvola_parole where attivita = p_attivita) >= 20000 then
    raise exception 'Questa attività è piena' using errcode = '22023';
  end if;
  insert into nuvola_parole (attivita, parola) values (p_attivita, w);
end $$;

-- Lettura delle parole raggruppate (per la pagina della lavagna)
create or replace function public.nuvola_leggi(p_attivita text, p_dal timestamptz default null)
returns table (parola text, n bigint)
language sql stable security definer set search_path = public as $$
  select parola, count(*) as n
  from nuvola_parole
  where attivita = p_attivita
    and (p_dal is null or at >= p_dal)
  group by parola
  order by n desc, parola
  limit 1000;
$$;

revoke all on function public.nuvola_invia(text, text) from public;
revoke all on function public.nuvola_leggi(text, timestamptz) from public;
grant execute on function public.nuvola_invia(text, text) to anon, authenticated;
grant execute on function public.nuvola_leggi(text, timestamptz) to anon, authenticated;
