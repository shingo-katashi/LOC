import "server-only";

import { isPublicIp } from "./ip";
import { lookupFailure, type LookupResult } from "./types";

const DEFAULT_TIMEOUT_MS = 4_500;

type FetchLike = typeof fetch;

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function numberOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export async function lookupIpwhois(
  ip: string | null,
  fetchImpl: FetchLike = fetch,
): Promise<LookupResult> {
  if (!ip) return lookupFailure("ipwhois", "Client IP could not be determined.");
  if (!isPublicIp(ip)) {
    return lookupFailure(
      "ipwhois",
      "Private or reserved IPs cannot be geolocated.",
    );
  }

  const controller = new AbortController();
  const timeoutMs = Number(process.env.GEOIP_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return lookupFailure("ipwhois", `ipwho.is HTTP ${response.status} error`);
    }

    const data = (await response.json()) as Record<string, unknown>;
    if (data.success !== true) {
      const message = stringOrNull(data.message) ?? "Unknown lookup error";
      return lookupFailure("ipwhois", `ipwho.is: ${message.slice(0, 160)}`);
    }

    return {
      status: "success",
      source: "ipwhois",
      country: stringOrNull(data.country),
      region: stringOrNull(data.region),
      city: stringOrNull(data.city),
      latitude: numberOrNull(data.latitude),
      longitude: numberOrNull(data.longitude),
      accuracyRadiusKm: null,
      queriedAt: new Date().toISOString(),
    };
  } catch (error) {
    return lookupFailure(
      "ipwhois",
      controller.signal.aborted
        ? `ipwho.is request timed out (${timeoutMs}ms)`
        : `ipwho.is network error: ${error instanceof Error ? error.name : "Unknown"}`,
    );
  } finally {
    clearTimeout(timeout);
  }
}