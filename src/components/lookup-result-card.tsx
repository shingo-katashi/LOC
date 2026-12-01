import type { LookupResult } from "@/lib/geoip/types";

const sourceNames = {
  maxmind: "MaxMind GeoLite2",
  ipwhois: "ipwho.is",
};

export function LookupResultCard({ result }: { result: LookupResult }) {
  const isSuccess = result.status === "success";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-800">
          {sourceNames[result.source]}
        </h3>
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
            isSuccess
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700"
          }`}
        >
          {isSuccess ? "Success" : "Failed"}
        </span>
      </div>

      {result.status === "success" ? (
        <div className="mt-4 space-y-3">
          <p className="break-words text-base font-semibold leading-6 text-slate-900">
            {[result.country, result.region, result.city]
              .filter((value) => value !== null)
              .join(" · ") || "No location label"}
          </p>
          <dl className="space-y-1.5 text-xs leading-5 text-slate-500">
            <div className="flex flex-wrap gap-x-2">
              <dt className="shrink-0 text-slate-400">Coordinates</dt>
              <dd className="font-mono">
                {result.latitude !== null && result.longitude !== null
                  ? `${result.latitude.toFixed(5)}, ${result.longitude.toFixed(5)}`
                  : "No coordinates"}
              </dd>
            </div>
            {result.accuracyRadiusKm !== null && (
              <div className="flex gap-2">
                <dt className="text-slate-400">Accuracy radius</dt>
                <dd>~{result.accuracyRadiusKm} km</dd>
              </div>
            )}
          </dl>
          {result.latitude !== null && result.longitude !== null && (
            <a
              href={`https://www.openstreetmap.org/?mlat=${result.latitude}&mlon=${result.longitude}#map=10/${result.latitude}/${result.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-xs font-bold text-emerald-700 underline decoration-emerald-200 underline-offset-4 hover:text-emerald-900"
            >
              View on OpenStreetMap ↗
            </a>
          )}
        </div>
      ) : (
        <p className="mt-4 break-words text-sm leading-6 text-rose-700">
          {result.error}
        </p>
      )}
    </section>
  );
}