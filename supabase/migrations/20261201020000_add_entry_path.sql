alter table public.visits
  add column if not exists entry_path text not null default '/';

comment on column public.visits.entry_path is '방문자가 접속한 경로(/, /skidki, /rasprodazha)';

drop index if exists visits_ip_created_at_idx;

create index if not exists visits_ip_path_created_at_idx
  on public.visits (ip_address, entry_path, created_at desc)
  where ip_address is not null;

create index if not exists visits_null_ip_path_created_at_idx
  on public.visits (entry_path, created_at desc)
  where ip_address is null;