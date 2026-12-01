import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { distanceInKilometers } from "../src/lib/distance";
import type { LookupResult } from "../src/lib/geoip/types";

function success(
  lat: number,
  lon: number,
  source: "maxmind" | "ipwhois",
): LookupResult {
  return {
    status: "success",
    source,
    country: "KR",
    region: null,
    city: "Seoul",
    latitude: lat,
    longitude: lon,
    accuracyRadiusKm: 10,
    queriedAt: new Date().toISOString(),
  };
}

describe("distanceInKilometers", () => {
  it("returns null when either lookup failed", () => {
    const ok = success(37.5665, 126.978, "maxmind");
    const fail: LookupResult = {
      status: "error",
      source: "ipwhois",
      error: "fail",
      queriedAt: new Date().toISOString(),
    };
    assert.equal(distanceInKilometers(ok, fail), null);
  });

  it("computes zero for identical coordinates", () => {
    const a = success(37.5665, 126.978, "maxmind");
    const b = success(37.5665, 126.978, "ipwhois");
    const km = distanceInKilometers(a, b);
    assert.ok(km !== null);
    assert.ok(km < 0.001);
  });

  it("computes plausible distance between two cities", () => {
    const seoul = success(37.5665, 126.978, "maxmind");
    const busan = success(35.1796, 129.0756, "ipwhois");
    const km = distanceInKilometers(seoul, busan);
    assert.ok(km !== null);
    assert.ok(km > 300 && km < 350);
  });
});