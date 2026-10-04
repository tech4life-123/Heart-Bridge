-- HeartBridge: announcements shown to all members (a banner at the top of the app).
-- Super Admin only writes. Members can only read what is live. Plain text only; links are
-- limited to this app (/app/...) or an https address. Nothing is ever deleted: switch off instead.

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(btrim(message)) between 5 and 200),
  tone text not null default 'info' check (tone in ('info', 'important', 'celebrate')),
  link_url text check (
    link_url is null or (
      char_length(link_url) <= 300 and (
        link_url ~ '^/app(/[A-Za-z0-9._~/-]*)?$'
        or link_url ~ '^https://[A-Za-z0-9.-]+(/[A-Za-z0-9._~/?#=&%+-]*)?$'
      )
    )
  ),
  link_label text check (link_label is null or char_length(btrim(link_label)) between 2 and 30),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default now() + interval '7 days',
  is_active boolean not null default true,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check ((link_url is null) = (link_label is null))
);
create index announcements_live_idx on public.announcements (starts_at, ends_at) where is_active;
create index announcements_creator_idx on public.announcements (created_by);
alter table public.announcements enable row level security;
revoke all on public.announcements from anon, authenticated;

-- What a signed-in member sees right now (newest first, at most 3).
create function public.active_announcements()
returns table (id uuid, message text, tone text, link_url text, link_label text, ends_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select a.id, a.message, a.tone, a.link_url, a.link_label, a.ends_at
  from public.announcements a
  where (select auth.uid()) is not null
    and a.is_active and a.starts_at <= now() and a.ends_at > now()
  order by a.created_at desc
  limit 3;
$$;
revoke execute on function public.active_announcements() from public, anon;
grant execute on function public.active_announcements() to authenticated;

-- "What's new": announcements from the last 90 days that were published (live or finished).
create function public.announcement_history()
returns table (id uuid, message text, tone text, link_url text, link_label text, starts_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select a.id, a.message, a.tone, a.link_url, a.link_label, a.starts_at
  from public.announcements a
  where (select auth.uid()) is not null
    and a.is_active and a.starts_at <= now() and a.starts_at > now() - interval '90 days'
  order by a.starts_at desc
  limit 20;
$$;
revoke execute on function public.announcement_history() from public, anon;
grant execute on function public.announcement_history() to authenticated;

create function public.admin_announcements()
returns table (id uuid, message text, tone text, link_url text, link_label text,
               starts_at timestamptz, ends_at timestamptz, is_active boolean, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_staff(array['admin']::public.admin_role[]);
  return query
    select a.id, a.message, a.tone, a.link_url, a.link_label, a.starts_at, a.ends_at, a.is_active, a.created_at
    from public.announcements a order by a.created_at desc limit 50;
end;
$$;
revoke execute on function public.admin_announcements() from public, anon;
grant execute on function public.admin_announcements() to authenticated;

create function public.admin_save_announcement(
  p_id uuid, p_message text, p_tone text, p_link_url text, p_link_label text,
  p_starts timestamptz, p_ends timestamptz, p_active boolean)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  msg text := btrim(coalesce(p_message, ''));
  url text := nullif(btrim(coalesce(p_link_url, '')), '');
  lbl text := nullif(btrim(coalesce(p_link_label, '')), '');
  st timestamptz := coalesce(p_starts, now());
  en timestamptz := coalesce(p_ends, now() + interval '7 days');
  rid uuid;
begin
  perform public.require_staff(array['admin']::public.admin_role[]);
  begin
    if p_id is null then
      insert into public.announcements (message, tone, link_url, link_label, starts_at, ends_at, is_active, created_by)
      values (msg, coalesce(p_tone, 'info'), url, lbl, st, en, coalesce(p_active, true), me)
      returning id into rid;
    else
      update public.announcements
        set message = msg, tone = coalesce(p_tone, 'info'), link_url = url, link_label = lbl,
            starts_at = st, ends_at = en, is_active = coalesce(p_active, true)
        where id = p_id
        returning id into rid;
      if rid is null then
        raise exception 'not_found' using errcode = 'no_data_found';
      end if;
    end if;
  exception when check_violation then
    raise exception 'invalid_announcement' using errcode = 'check_violation';
  end;
  perform public.write_audit(case when p_id is null then 'create_announcement' else 'update_announcement' end,
    'announcement', rid::text, jsonb_build_object('tone', coalesce(p_tone, 'info'), 'active', coalesce(p_active, true)));
  return rid;
end;
$$;
revoke execute on function public.admin_save_announcement(uuid, text, text, text, text, timestamptz, timestamptz, boolean) from public, anon;
grant execute on function public.admin_save_announcement(uuid, text, text, text, text, timestamptz, timestamptz, boolean) to authenticated;

create function public.admin_set_announcement_active(p_id uuid, p_active boolean)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.require_staff(array['admin']::public.admin_role[]);
  update public.announcements set is_active = coalesce(p_active, false) where id = p_id;
  if not found then
    raise exception 'not_found' using errcode = 'no_data_found';
  end if;
  perform public.write_audit('set_announcement_active', 'announcement', p_id::text,
    jsonb_build_object('active', coalesce(p_active, false)));
end;
$$;
revoke execute on function public.admin_set_announcement_active(uuid, boolean) from public, anon;
grant execute on function public.admin_set_announcement_active(uuid, boolean) to authenticated;
