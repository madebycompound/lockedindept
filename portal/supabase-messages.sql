-- Private messages between each member and the coach. One thread per member, keyed by member_id.
-- A member reads and writes only their own thread. The coach reads every thread and replies in any of them.
-- Either side may mark the other's messages as read, and nothing else about a message can be changed.
create table if not exists public.member_messages (
  id bigint generated always as identity primary key,
  member_id uuid not null references auth.users(id) on delete cascade,
  from_coach boolean not null default false,
  from_name text check (from_name is null or char_length(from_name) <= 80),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists member_messages_member_idx on public.member_messages (member_id, created_at);
alter table public.member_messages enable row level security;
create policy "thread is read by its member and the coach" on public.member_messages
  for select using ((select auth.uid()) = member_id or public.is_coach());
create policy "member writes in their own thread" on public.member_messages
  for insert with check ((select auth.uid()) = member_id and from_coach = false);
create policy "coach replies in any thread" on public.member_messages
  for insert with check (public.is_coach() and from_coach = true);
create policy "each side marks the other's messages read" on public.member_messages
  for update using (((select auth.uid()) = member_id and from_coach) or (public.is_coach() and not from_coach))
  with check (((select auth.uid()) = member_id and from_coach) or (public.is_coach() and not from_coach));
revoke all on public.member_messages from anon;
revoke update, delete, truncate, references, trigger on public.member_messages from authenticated;
grant select, insert on public.member_messages to authenticated;
grant update (read_at) on public.member_messages to authenticated;
