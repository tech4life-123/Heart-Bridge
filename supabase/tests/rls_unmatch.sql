-- HeartBridge: behavioural tests for unmatch.
-- Run in the Supabase SQL Editor (as postgres). Rolls back by raising an exception whose
-- message is the JSON result. Every value must be `true`. Leaves no data behind.

do $$
declare
  a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); c uuid := gen_random_uuid();
  lib uuid; mont uuid; mid uuid;
  res jsonb := '{}'::jsonb; n int; ok boolean;
begin
  insert into auth.users (id, aud, role, email, raw_user_meta_data) values
    (a, 'authenticated', 'authenticated', 'a@test.invalid', '{"first_name":"Ama","date_of_birth":"1995-05-20"}'),
    (b, 'authenticated', 'authenticated', 'b@test.invalid', '{"first_name":"Bo","date_of_birth":"1993-03-03"}'),
    (c, 'authenticated', 'authenticated', 'c@test.invalid', '{"first_name":"Cee","date_of_birth":"1990-01-01"}');
  select id into lib from public.locations where kind = 'country' and iso_code = 'LR';
  select id into mont from public.locations where kind = 'region' and slug = 'montserrado' and parent_id = lib;
  update public.profiles set gender='woman', country_id=lib, region_id=mont, onboarding_completed_at=now() where id = a;
  update public.profiles set gender='man', country_id=lib, region_id=mont, onboarding_completed_at=now() where id in (b, c);
  update public.preferences set seeking_genders='{man}', age_min=25, age_max=45 where user_id = a;
  update public.preferences set seeking_genders='{woman}', age_min=25, age_max=45 where user_id in (b, c);

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.likes (liker_id, liked_id) values (a, b);
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  insert into public.likes (liker_id, liked_id) values (b, a);
  mid := public.match_id_with(a);
  perform public.send_message(mid, 'hello');
  select count(*) into n from public.my_matches();
  res := res || jsonb_build_object('01 match is listed before unmatching', n = 1);
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated')::text, true);
  set local role authenticated;
  ok := false;
  begin perform public.unmatch(mid); exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('02 an outsider cannot unmatch other people', ok);
  reset role;

  set local role anon;
  ok := false;
  begin perform public.unmatch(mid); exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('03 anon cannot unmatch', ok);
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.unmatch(mid);
  perform public.unmatch(mid);
  select count(*) into n from public.my_matches();
  res := res || jsonb_build_object('04 match is gone for the person who unmatched', n = 0);
  res := res || jsonb_build_object('05 no longer counted as matched', not public.are_matched(b));
  select count(*) into n from public.my_blocked();
  res := res || jsonb_build_object('06 an unmatch is not shown as a block', n = 0);
  ok := false;
  begin perform public.send_message(mid, 'hi'); exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('07 cannot message after unmatching', ok);
  perform public.report_user(b, 'harassment');
  res := res || jsonb_build_object('08 can still report after unmatching', true);
  res := res || jsonb_build_object('09 profile is no longer visible', not public.can_view_profile(b));
  reset role;

  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.my_matches();
  res := res || jsonb_build_object('10 match is gone for the other person', n = 0);
  ok := false;
  begin perform public.send_message(mid, 'why?'); exception when insufficient_privilege then ok := true; end;
  res := res || jsonb_build_object('11 the other person cannot message', ok);
  insert into public.blocks (blocker_id, blocked_id) values (b, c);
  select count(*) into n from public.my_blocked();
  res := res || jsonb_build_object('12 a normal block still works and is listed', n = 1);
  reset role;

  select count(*) into n from public.messages where match_id = mid;
  res := res || jsonb_build_object('13 messages are kept for safety review', n = 1);

  raise exception 'RESULTS %', res::text;
end $$;
