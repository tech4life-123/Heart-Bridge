-- HeartBridge: unmatch. Safe to run more than once. Deletes nothing.
-- An unmatch is stored next to blocks, so every existing check (matches list, chat, messages,
-- photos, discovery, notifications) already hides both people from each other.
-- The match and its messages stay in the database so a report can still be reviewed.

alter table public.blocks add column if not exists kind text not null default 'block';

do $$
begin
  if not exists (select 1 from pg_constraint
                 where conname = 'blocks_kind_known' and conrelid = 'public.blocks'::regclass) then
    alter table public.blocks add constraint blocks_kind_known check (kind in ('block', 'unmatch'));
  end if;
end $$;

create or replace function public.unmatch(p_match_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  other uuid;
begin
  if me is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  select case when m.user_a = me then m.user_b else m.user_a end into other
  from public.matches m
  where m.id = p_match_id and me in (m.user_a, m.user_b);
  if other is null then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  -- An existing block stays a block.
  insert into public.blocks (blocker_id, blocked_id, kind)
  values (me, other, 'unmatch')
  on conflict (blocker_id, blocked_id) do nothing;
end;
$$;
revoke execute on function public.unmatch(uuid) from public, anon;
grant execute on function public.unmatch(uuid) to authenticated;

-- The "Blocked people" list shows real blocks only, not unmatches.
create or replace function public.my_blocked()
returns table (blocked_id uuid, first_name text, blocked_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select b.blocked_id, p.first_name, b.created_at
  from public.blocks b
  join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = (select auth.uid()) and b.kind = 'block'
  order by b.created_at desc
  limit 200;
$$;
revoke execute on function public.my_blocked() from public, anon;
grant execute on function public.my_blocked() to authenticated;
