import "server-only";

import { lookupIpwhois } from "./geoip/ipwhois";
import { lookupMaxmind } from "./geoip/maxmind";
import type { LookupResult } from "./geoip/types";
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
  ip: string,
): Promise<boolean> {
  const since = new Date(
    Date.now() - VISIT_DEDUP_MINUTES * 60 * 1_000,
  ).toISOString();

  const { data, error } = await supabase
    .from("visits")
    .select("id")
    .eq("ip_address", ip)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("중복 방문 확인 실패:", error.message);
    return false;
  }

  return data !== null;
}

export async function recordVisit(ip: string | null): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    console.error("방문 기록 저장 실패: Supabase 환경 변수가 설정되지 않았습니다.");
    return;
  }

  await purgeExpiredVisitsIfDue(supabase);

  if (ip && (await shouldSkipDuplicateVisit(supabase, ip))) {
    return;
  }

  const [maxmindResult, ipwhoisResult] = await Promise.all([
    lookupMaxmind(ip),
    lookupIpwhois(ip),
  ]);

  const { error } = await supabase.from("visits").insert({
    ip_address: ip,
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
      error: "SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY를 설정해 주세요.",
    };
  }

  const from = (page - 1) * pageSize;
  const { data, count, error } = await supabase
    .from("visits")
    .select("id, created_at, ip_address, maxmind_result, ipwhois_result", {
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
