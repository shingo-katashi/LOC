import "server-only";

import { lookupIpwhois } from "./geoip/ipwhois";
import { lookupMaxmind } from "./geoip/maxmind";
import type { LookupResult } from "./geoip/types";
import type { LandingEntryPath } from "./entry-paths";
import { isLandingEntryPath } from "./entry-paths";
import { getSupabaseAdmin } from "./supabase";
import {
  PURGE_MIN_INTERVAL_MS,
  VISIT_DEDUP_MINUTES,
  VISIT_RETENTION_DAYS,
} from "./visit-policy";

let lastPurgeAttemptAt = 0;

export type Visit = {
  id: number;
  created_at: string;
  ip_address: string | null;
  entry_path: string;
  maxmind_result: LookupResult;
  ipwhois_result: LookupResult;
};

async function purgeExpiredVisitsIfDue(
  supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
): Promise<void> {
  const now = Date.now();
  if (now - lastPurgeAttemptAt < PURGE_MIN_INTERVAL_MS) return;
  lastPurgeAttemptAt = now;

  const cutoff = new Date(
    now - VISIT_RETENTION_DAYS * 24 * 60 * 60 * 1_000,
  ).toISOString();

  const { error } = await supabase
    .from("visits")
    .delete()
    .lt("created_at", cutoff);

  if (error) {
    console.error("오래된 방문 기록 삭제 실패:", error.message);
  }
}

async function shouldSkipDuplicateVisit(
  supabase: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  entryPath: LandingEntryPath,
  ip: string | null,
): Promise<boolean> {
  const since = new Date(
    Date.now() - VISIT_DEDUP_MINUTES * 60 * 1_000,
  ).toISOString();

  let query = supabase
    .from("visits")
    .select("id")
    .eq("entry_path", entryPath)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1);

  query = ip
    ? query.eq("ip_address", ip)
    : query.is("ip_address", null);

  const { data, error } = await query.maybeSingle();

  if (error) {
    console.error("중복 방문 확인 실패:", error.message);
    return false;
  }

  return data !== null;
}

export async function recordVisit(
  ip: string | null,
  entryPath: LandingEntryPath,
): Promise<void> {
  if (!isLandingEntryPath(entryPath)) {
    console.error("방문 기록 저장 실패: 유효하지 않은 entry_path", entryPath);
    return;
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.error("방문 기록 저장 실패: Supabase 환경 변수가 설정되지 않았습니다.");
    return;
  }

  await purgeExpiredVisitsIfDue(supabase);

  if (await shouldSkipDuplicateVisit(supabase, entryPath, ip)) {
    return;
  }

  const [maxmindResult, ipwhoisResult] = await Promise.all([
    lookupMaxmind(ip),
    lookupIpwhois(ip),
  ]);

  const { error } = await supabase.from("visits").insert({
    ip_address: ip,
    entry_path: entryPath,
    maxmind_result: maxmindResult,
    ipwhois_result: ipwhoisResult,
  });

  if (error) {
    console.error("방문 기록 저장 실패:", error.message);
  }
}

export async function getVisits(page: number, pageSize = 50) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      visits: [] as Visit[],
      total: 0,
      error: "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    };
  }

  const from = (page - 1) * pageSize;
  const { data, count, error } = await supabase
    .from("visits")
    .select(
      "id, created_at, ip_address, entry_path, maxmind_result, ipwhois_result",
      {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);

  if (error) {
    return { visits: [] as Visit[], total: 0, error: error.message };
  }

  return {
    visits: (data ?? []) as Visit[],
    total: count ?? 0,
    error: null,
  };
}

export async function deleteAllVisits(): Promise<{
  deleted: number;
  error: string | null;
}> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return {
      deleted: 0,
      error: "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    };
  }

  const { count, error: countError } = await supabase
    .from("visits")
    .select("*", { count: "exact", head: true });

  if (countError) {
    return { deleted: 0, error: countError.message };
  }

  const total = count ?? 0;
  if (total === 0) {
    return { deleted: 0, error: null };
  }

  const { error } = await supabase
    .from("visits")
    .delete()
    .gte("created_at", "1970-01-01T00:00:00.000Z");

  if (error) {
    return { deleted: 0, error: error.message };
  }

  return { deleted: total, error: null };
}
