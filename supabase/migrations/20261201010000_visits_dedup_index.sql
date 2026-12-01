-- 같은 IP의 최근 방문 여부(10분 dedup) 조회용
create index if not exists visits_ip_created_at_idx
  on public.visits (ip_address, created_at desc)
  where ip_address is not null;

-- 30일 지난 기록 일괄 삭제 (pg_cron·수동 실행·앱에서 호출 가능)
create or replace function public.purge_visits_older_than(days integer default 30)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_count bigint;
begin
  delete from public.visits
  where created_at < now() - make_interval(days => days);

  get diagnostics deleted_count = row_count;
  return deleted_count;
end;
$$;

revoke all on function public.purge_visits_older_than(integer) from public;
grant execute on function public.purge_visits_older_than(integer) to service_role;

comment on function public.purge_visits_older_than is
  '보관 기간(기본 30일)이 지난 visits 행을 삭제합니다.';