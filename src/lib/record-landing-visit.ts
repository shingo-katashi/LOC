import "server-only";

import { after } from "next/server";
import { headers } from "next/headers";
import { getClientIp } from "@/lib/geoip/ip";
import type { LandingEntryPath } from "@/lib/entry-paths";
import { recordVisit } from "@/lib/visits";

export async function scheduleLandingVisitRecord(entryPath: LandingEntryPath) {
  const requestHeaders = await headers();
  const ip = getClientIp(requestHeaders);

  after(async () => {
    await recordVisit(ip, entryPath);
  });
}