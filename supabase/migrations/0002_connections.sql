-- Forward-only migration: shared-connection fields. Safe to run once after 0001_init.sql.
alter table public.profiles add column if not exists hometown text not null default '';
alter table public.profiles add column if not exists high_school text not null default '';
alter table public.profiles add column if not exists activities text[] not null default '{}';
alter table public.founders add column if not exists alma_mater text[] not null default '{}';
alter table public.founders add column if not exists affinities text[] not null default '{}';
