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
  const record = names as { ko?: string; en?: string };
  return record.ko ?? record.en ?? null;
}

export function lookupMaxmind(ip: string | null): LookupResult {
  if (!ip) return lookupFailure("maxmind", "접속 IP를 확인할 수 없습니다.");
  if (!isPublicIp(ip)) {
    return lookupFailure(
      "maxmind",
      "사설·예약 IP는 위치를 조회할 수 없습니다.",
    );
  }

  try {
    const result = getReader().get(ip);
    if (!result) {
      return lookupFailure("maxmind", "GeoLite2 DB에 이 IP의 위치가 없습니다.");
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
        ? "GeoLite2 DB가 설치되지 않았습니다. npm run geo:update를 실행하세요."
        : "GeoLite2 DB를 읽는 중 오류가 발생했습니다.",
    );
  }
}