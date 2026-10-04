-- HeartBridge announcements: behavioural tests. Run in the Supabase SQL Editor (as postgres).
-- Rolls back by raising an exception whose message is the JSON result. Every value must be `true`.

do $$
declare
  adm uuid := gen_random_uuid(); modr uuid := gen_random_uuid(); u uuid := gen_random_uuid();
  live uuid; res jsonb := '{}'::jsonb; n int; ok boolean; c int; hid uuid;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (adm, 'authenticated', 'authenticated', 'adm@test.invalid', '{"first_name":"Adm","date_of_birth":"1985-01-01"}'),
    (modr, 'authenticated', 'authenticated', 'mod@test.invalid', '{"first_name":"Mod","date_of_birth":"1985-01-01"}'),
    (u, 'authenticated', 'authenticated', 'u@test.invalid', '{"first_name":"Una","date_of_birth":"1995-05-20"}');
  insert into public.admin_roles (user_id, role) values (adm, 'admin'), (modr, 'moderator');

  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  set local role authenticated;
  live := public.admin_save_announcement(null, 'Premium is now live. Thank you for testing!', 'celebrate', '/app/premium', 'See Premium', null, null, true);
  res := res || jsonb_build_object('01 Super Admin can publish', live is not null);
  hid := public.admin_save_announcement(null, 'This one is switched off.', 'info', null, null, null, null, false);
  perform public.admin_save_announcement(null, 'Already finished news item.', 'info', null, null, now() - interval '3 days', now() - interval '1 day', true);
  perform public.admin_save_announcement(null, 'Scheduled for the future.', 'info', null, null, now() + interval '1 day', now() + interval '2 days', true);
  ok := false; begin perform public.admin_save_announcement(null, 'Bad link here.', 'info', 'javascript:alert(1)', 'Click', null, null, true); exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('02 script link refused', ok);
  ok := false; begin perform public.admin_save_announcement(null, 'Bad link http.', 'info', 'http://example.com', 'Click', null, null, true); exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('03 non-https link refused', ok);
  ok := false; begin perform public.admin_save_announcement(null, 'Link needs label.', 'info', '/app/premium', null, null, null, true); exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('04 link without label refused', ok);
  ok := false; begin perform public.admin_save_announcement(null, 'Hi', 'info', null, null, null, null, true); exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('05 too-short message refused', ok);
  ok := false; begin perform public.admin_save_announcement(null, 'Ends before it starts.', 'info', null, null, now(), now() - interval '1 hour', true); exception when check_violation then ok := true; end;
  res := res || jsonb_build_object('06 end before start refused', ok);
  select count(*) into n from public.admin_announcements();
  res := res || jsonb_build_object('07 Super Admin sees all', n >= 4);
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.active_announcements() where id = live;
  res := res || jsonb_build_object('08 member sees the live one', n = 1);
  select count(*) into n from public.active_announcements() where message in ('This one is switched off.', 'Already finished news item.', 'Scheduled for the future.');
  res := res || jsonb_build_object('09 off, finished and future ones are hidden', n = 0);
  select count(*) into n from public.announcement_history() where message = 'Already finished news item.';
  res := res || jsonb_build_object('10 finished one appears in What is new', n = 1);
  select count(*) into n from public.announcement_history() where message in ('This one is switched off.', 'Scheduled for the future.');
  res := res || jsonb_build_object('11 off and future never in history', n = 0);
  begin perform 1 from public.announcements; res := res || jsonb_build_object('12 table not readable by members', false);
  exception when insufficient_privilege then res := res || jsonb_build_object('12 table not readable by members', true); end;
  ok := false; begin perform public.admin_save_announcement(null, 'Member tries to post.', 'info', null, null, null, null, true); exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('13 member cannot publish', ok);
  ok := false; begin perform public.admin_announcements(); exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('14 member cannot open the admin list', ok);
  reset role;

  set local role anon;
  ok := false; begin perform public.active_announcements(); exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('15 visitors cannot read announcements', ok);
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', modr, 'role', 'authenticated')::text, true);
  set local role authenticated;
  ok := false; begin perform public.admin_save_announcement(null, 'Moderator tries to post.', 'info', null, null, null, null, true); exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('16 moderator cannot publish', ok);
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', adm, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.admin_set_announcement_active(live, false);
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.active_announcements() where id = live;
  res := res || jsonb_build_object('17 switching off hides it at once', n = 0);
  reset role;
  select count(*) into c from public.audit_logs where actor_id = adm and action in ('create_announcement', 'set_announcement_active');
  res := res || jsonb_build_object('18 publishing and switching off are audited', c >= 2);

  raise exception 'RESULTS %', res::text;
end $$;
