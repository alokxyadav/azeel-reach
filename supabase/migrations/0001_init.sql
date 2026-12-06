-- Azeel Reach schema. Run in Supabase SQL editor or via `supabase db push`.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ───────── Private user tables ─────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email text not null default '',
  college text not null default '',
  graduation_year int check (graduation_year between 1990 and 2100),
  location text not null default '',
  headline text not null default '',
  education text not null default '',
  skills text[] not null default '{}',
  projects jsonb not null default '[]',
  experience jsonb not null default '[]',
  achievements text[] not null default '{}',
  interests text[] not null default '{}',
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null, file_name text not null, parsed jsonb,
  created_at timestamptz not null default now()
);
create table public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  opportunity_types text[] not null default '{Internship}',
  industries text[] not null default '{}',
  locations text[] not null default '{}',
  stages text[] not null default '{}',
  weights jsonb not null default '{"skills":30,"industry":20,"experience":20,"product":15,"role":10,"location":5}',
  updated_at timestamptz not null default now()
);
create table public.user_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document text not null check (document in ('terms','privacy')),
  version text not null, accepted_at timestamptz not null default now()
);

-- ───────── Researched directory (read-only to users) ─────────
create table public.startups (
  id text primary key,
  name text not null, website text not null,
  industry text not null check (industry in ('AI and ML','SaaS','FinTech','EdTech','HealthTech','Developer Tools','E-commerce','Cybersecurity','DeepTech','ClimateTech','Other')),
  location text not null default 'India', description text not null default '', product text not null default '',
  founded_year int check (founded_year between 1900 and 2100), stage text,
  source_url text not null check (source_url ~* '^https?://'),
  researched_on date,
  verification_status text not null default 'unverified' check (verification_status in ('verified','public','inferred','unverified')),
  created_at timestamptz not null default now()
);
create table public.founders (
  id text primary key,
  startup_id text not null references public.startups(id) on delete cascade,
  name text not null, role text not null default 'Founder', background text not null default '', profile_url text,
  source_url text not null check (source_url ~* '^https?://'),
  verification_status text not null default 'unverified' check (verification_status in ('verified','public','inferred','unverified')),
  created_at timestamptz not null default now()
);
create table public.founder_sources (
  id uuid primary key default gen_random_uuid(),
  founder_id text not null references public.founders(id) on delete cascade,
  url text not null check (url ~* '^https?://'), kind text not null default 'team_page', note text, retrieved_on date
);
create table public.founder_emails (
  id uuid primary key default gen_random_uuid(),
  founder_id text not null references public.founders(id) on delete cascade,
  email text not null, source_url text, listed_publicly boolean not null default false,
  unique (founder_id, email)
);
create table public.email_verifications (
  id uuid primary key default gen_random_uuid(),
  founder_email_id uuid not null references public.founder_emails(id) on delete cascade,
  level text not null check (level in ('publicly_listed','syntax_valid','mx_checked','third_party','unverified','invalid','unknown')),
  detail text, checked_at timestamptz not null default now()
);

-- ───────── User activity ─────────
create table public.match_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  founder_id text not null references public.founders(id) on delete cascade,
  score numeric(5,2) not null check (score between 0 and 100),
  breakdown jsonb not null, reasons jsonb not null, computed_at timestamptz not null default now(),
  unique (user_id, founder_id)
);
create table public.saved_founders (
  user_id uuid not null references auth.users(id) on delete cascade,
  founder_id text not null references public.founders(id) on delete cascade,
  created_at timestamptz not null default now(), primary key (user_id, founder_id)
);
create table public.email_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  founder_id text not null references public.founders(id) on delete cascade,
  opportunity_type text not null, tone text not null default 'professional',
  subject text not null check (char_length(subject) <= 200), body text not null check (char_length(body) <= 5000),
  engine text not null default 'template' check (engine in ('ollama','template','manual')),
  status text not null default 'draft' check (status in ('draft','reviewed','test_sent')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.outreach_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  founder_id text not null references public.founders(id) on delete cascade,
  status text not null default 'Discovered' check (status in ('Discovered','Saved','Draft created','Reviewed','Test sent','Follow-up required','Replied (manual)','Closed')),
  notes text not null default '', next_action text not null default '', follow_up_on date,
  last_activity_at timestamptz not null default now(), created_at timestamptz not null default now(),
  unique (user_id, founder_id)
);
create table public.outreach_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  founder_id text not null references public.founders(id) on delete cascade,
  kind text not null, detail text not null default '', created_at timestamptz not null default now()
);

-- ───────── Indexes ─────────
create index on public.founders (startup_id);
create index on public.startups (industry);
create index on public.founder_sources (founder_id);
create index on public.founder_emails (founder_id);
create index on public.resumes (user_id);
create index on public.match_results (user_id, score desc);
create index on public.email_drafts (user_id, updated_at desc);
create index on public.outreach_records (user_id, last_activity_at desc);
create index on public.outreach_events (user_id, created_at desc);
create index on public.user_consents (user_id);

-- ───────── updated_at triggers ─────────
create trigger t_profiles_upd before update on public.profiles for each row execute function public.set_updated_at();
create trigger t_prefs_upd before update on public.user_preferences for each row execute function public.set_updated_at();
create trigger t_drafts_upd before update on public.email_drafts for each row execute function public.set_updated_at();

-- ───────── New-user bootstrap: profile + consent records from signup metadata ─────────
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), coalesce(new.email, ''));
  insert into public.user_preferences (user_id) values (new.id);
  insert into public.user_consents (user_id, document, version) values (new.id, 'terms', '2026-12'), (new.id, 'privacy', '2026-12');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ───────── Row Level Security ─────────
alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.user_preferences enable row level security;
alter table public.user_consents enable row level security;
alter table public.match_results enable row level security;
alter table public.saved_founders enable row level security;
alter table public.email_drafts enable row level security;
alter table public.outreach_records enable row level security;
alter table public.outreach_events enable row level security;
alter table public.startups enable row level security;
alter table public.founders enable row level security;
alter table public.founder_sources enable row level security;
alter table public.founder_emails enable row level security;
alter table public.email_verifications enable row level security;

-- Own-row policies (profiles keyed by id, everything else by user_id)
create policy profiles_own on public.profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy resumes_own on public.resumes for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy prefs_own on public.user_preferences for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy match_own on public.match_results for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy saved_own on public.saved_founders for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy drafts_own on public.email_drafts for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy outreach_own on public.outreach_records for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy events_own on public.outreach_events for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
-- Consents: user can read and add their own, never edit or delete history.
create policy consents_read on public.user_consents for select to authenticated using (user_id = auth.uid());
create policy consents_add on public.user_consents for insert to authenticated with check (user_id = auth.uid());
-- Directory: read-only for signed-in users; writes only via service role (bypasses RLS).
create policy startups_read on public.startups for select to authenticated using (true);
create policy founders_read on public.founders for select to authenticated using (true);
create policy fsources_read on public.founder_sources for select to authenticated using (true);
create policy femails_read on public.founder_emails for select to authenticated using (true);
create policy everif_read on public.email_verifications for select to authenticated using (true);

-- ───────── Storage: private CV bucket, one folder per user ─────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array['application/pdf']) on conflict (id) do nothing;
create policy resumes_obj_rw on storage.objects for all to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = auth.uid()::text);
