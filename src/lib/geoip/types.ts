export type LookupSource = "maxmind" | "ipwhois";

export type LookupSuccess = {
  status: "success";
  source: LookupSource;
  country: string | null;
  region: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  accuracyRadiusKm: number | null;
  queriedAt: string;
};

export type LookupFailure = {
  status: "error";
  source: LookupSource;
  error: string;
  queriedAt: string;
};

export type LookupResult = LookupSuccess | LookupFailure;

export function lookupFailure(
  source: LookupSource,
  error: string,
): LookupFailure {
  return {
    status: "error",
    source,
    error,
    queriedAt: new Date().toISOString(),
  };
}
