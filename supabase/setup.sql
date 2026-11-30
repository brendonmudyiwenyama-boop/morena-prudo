-- Arjuun nudges & stakes: run once in Supabase › SQL Editor.
-- Before running, replace PASTE_YOUR_CRON_SECRET (near the bottom) with the CRON_SECRET you set on the function.

-- 1. Where each device's push subscription lives (one row per installed app per device)
create table if not exists public.push_subs (
  endpoint   text primary key,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  app        text not null check (app in ('al','cx')),
  sub        jsonb not null,
  ua         text,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists "own push subs" on public.push_subs;
create policy "own push subs" on public.push_subs
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2. What has already been sent today, so nothing fires twice
create table if not exists public.nudge_log (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  slot    text not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, day, slot)
);
alter table public.nudge_log enable row level security;   -- no policies: only the server function touches it

-- Newer projects don't open new tables to the API roles automatically
grant select, insert, update, delete on table public.push_subs to authenticated;
grant select, insert, update, delete on table public.push_subs, public.nudge_log, public.kv to service_role;

-- 3. Wake the function every 15 minutes
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule('arjuun-nudge') where exists (select 1 from cron.job where jobname = 'arjuun-nudge');
select cron.schedule('arjuun-nudge', '*/15 * * * *', $$
  select net.http_post(
    url     := 'https://mzkjvtcdbzpdxtdrwazw.supabase.co/functions/v1/nudge',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', 'PASTE_YOUR_CRON_SECRET'),
    body    := '{"action":"cron"}'::jsonb
  );
$$);

-- 4. Check: the function assumes your kv table's owner column is called user_id. This lists kv's columns.
--    If the owner column has another name, set KV_OWNER_COLUMN to it in the function's secrets.
select column_name from information_schema.columns where table_schema = 'public' and table_name = 'kv';
