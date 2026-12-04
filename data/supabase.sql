-- Playnook: Tabelle für Spielstände
-- In Supabase → SQL Editor → New query einfügen und auf "Run" klicken.

create table if not exists public.spielstaende (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  daten        jsonb not null default '{}'::jsonb,
  aktualisiert timestamptz not null default now()
);

alter table public.spielstaende enable row level security;

-- Jeder darf nur seinen eigenen Spielstand lesen und schreiben
drop policy if exists "eigenen Spielstand lesen" on public.spielstaende;
create policy "eigenen Spielstand lesen" on public.spielstaende
  for select using (auth.uid() = user_id);

drop policy if exists "eigenen Spielstand anlegen" on public.spielstaende;
create policy "eigenen Spielstand anlegen" on public.spielstaende
  for insert with check (auth.uid() = user_id);

drop policy if exists "eigenen Spielstand ändern" on public.spielstaende;
create policy "eigenen Spielstand ändern" on public.spielstaende
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
