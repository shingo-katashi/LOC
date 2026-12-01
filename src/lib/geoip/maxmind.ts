import "server-only";

import fs from "node:fs";
import path from "node:path";
import { Reader, type CityResponse } from "maxmind";
import { isPublicIp } from "./ip";
import { lookupFailure, type LookupResult } from "./types";

const databasePath = path.join(process.cwd(), "data", "GeoLite2-City.mmdb");
let reader: Reader<CityResponse> | null = null;

function getReader(): Reader<CityResponse> {
  if (!reader) {
    const buffer = fs.readFileSync(databasePath);
    reader = new Reader<CityResponse>(buffer);
  }
  return reader;
}

function localizedName(names: unknown): string | null {
  if (!names || typeof names !== "object") return null;
  const record = names as { en?: string; ru?: string; ko?: string };
  return record.en ?? record.ru ?? record.ko ?? null;
}

export function lookupMaxmind(ip: string | null): LookupResult {
  if (!ip) return lookupFailure("maxmind", "Client IP could not be determined.");
  if (!isPublicIp(ip)) {
    return lookupFailure(
      "maxmind",
      "Private or reserved IPs cannot be geolocated.",
    );
  }

  try {
    const result = getReader().get(ip);
    if (!result) {
      return lookupFailure("maxmind", "No location found in GeoLite2 for this IP.");
    }

    return {
      status: "success",
      source: "maxmind",
      country:
        localizedName(result.country?.names) ??
        localizedName(result.registered_country?.names) ??
        null,
      region: localizedName(result.subdivisions?.[0]?.names),
      city: localizedName(result.city?.names),
      latitude: result.location?.latitude ?? null,
      longitude: result.location?.longitude ?? null,
      accuracyRadiusKm: result.location?.accuracy_radius ?? null,
      queriedAt: new Date().toISOString(),
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    return lookupFailure(
      "maxmind",
      code === "ENOENT"
        ? "GeoLite2 DB is missing. Run npm run geo:update."
        : "Error reading the GeoLite2 database.",
    );
  }
}