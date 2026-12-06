-- RLS isolation check. Run in the Supabase SQL editor AFTER applying 0001_init.sql.
-- It creates two throwaway users, impersonates each, and asserts isolation. Everything is rolled back.
begin;
do $$
declare a uuid := gen_random_uuid(); b uuid := gen_random_uuid(); n int;
begin
  insert into auth.users (id, email, aud, role) values (a, 'rls-a@test.invalid', 'authenticated', 'authenticated'), (b, 'rls-b@test.invalid', 'authenticated', 'authenticated');
  -- signup trigger must have created profile + consent rows
  select count(*) into n from public.profiles where id in (a, b);              if n <> 2 then raise exception 'FAIL: signup trigger did not create profiles (%)', n; end if;
  select count(*) into n from public.user_consents where user_id in (a, b);    if n <> 4 then raise exception 'FAIL: consent rows missing (%)', n; end if;

  insert into public.startups (id, name, website, industry, source_url) values ('rls-co', 'RLS Co', 'https://x.test', 'SaaS', 'https://x.test');
  insert into public.founders (id, startup_id, name, source_url) values ('rls-f', 'rls-co', 'F', 'https://x.test');
  insert into public.email_drafts (user_id, founder_id, opportunity_type, subject, body) values (a, 'rls-f', 'Internship', 's', 'b');
  insert into public.outreach_records (user_id, founder_id) values (a, 'rls-f');

  -- impersonate B
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.email_drafts;       if n <> 0 then raise exception 'FAIL: B can read A drafts (%)', n; end if;
  select count(*) into n from public.outreach_records;   if n <> 0 then raise exception 'FAIL: B can read A outreach (%)', n; end if;
  select count(*) into n from public.profiles;           if n <> 1 then raise exception 'FAIL: B sees % profiles, expected only own', n; end if;
  select count(*) into n from public.startups;           if n < 1 then raise exception 'FAIL: directory unreadable for signed-in users'; end if;
  begin insert into public.email_drafts (user_id, founder_id, opportunity_type, subject, body) values (a, 'rls-f', 'Internship', 'x', 'y');
        raise exception 'FAIL: B inserted a draft as A'; exception when insufficient_privilege or check_violation then null; end;
  begin insert into public.startups (id, name, website, industry, source_url) values ('evil', 'E', 'https://e.test', 'SaaS', 'https://e.test');
        raise exception 'FAIL: user wrote to directory'; exception when insufficient_privilege or check_violation then null; end;
  update public.profiles set full_name = 'hacked' where id = a;
  get diagnostics n = row_count;                          if n <> 0 then raise exception 'FAIL: B updated A profile'; end if;
  raise notice 'RLS CHECK PASSED';
end $$;
rollback;
