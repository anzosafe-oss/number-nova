create table public.number_nova_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 best bigint not null default 0 check (best >= 0),
 coins bigint not null default 0 check (coins >= 0),
 unlocked bigint not null default 256 check (unlocked >= 256),
 game_state jsonb not null default '{}'::jsonb check (jsonb_typeof(game_state) = 'object' and octet_length(game_state::text) <= 131072),
 revision bigint not null default 0 check (revision >= 0),
 updated_at timestamptz not null default now()
);
alter table public.number_nova_progress enable row level security;
revoke all on public.number_nova_progress from anon;
grant select, insert, update on public.number_nova_progress to authenticated;
create policy number_nova_select_own on public.number_nova_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy number_nova_insert_own on public.number_nova_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy number_nova_update_own on public.number_nova_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
