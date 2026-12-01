import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminClearVisitsButton } from "@/components/admin-clear-visits-button";
import { LookupResultCard } from "@/components/lookup-result-card";
import { distanceInKilometers } from "@/lib/distance";
import { getVisits } from "@/lib/visits";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

type AdminPageProps = {
  params: Promise<{ adminPath: string }>;
  searchParams: Promise<{
    page?: string | string[];
    cleared?: string | string[];
    clearError?: string | string[];
  }>;
};

function firstQueryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata: Metadata = {
  title: "Visit log",
  robots: { index: false, follow: false, nocache: true },
};

function formatVisitDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

function formatDistance(distance: number) {
  if (distance < 0.05) return "The two coordinates are nearly identical.";
  if (distance < 1) return "The two coordinates are less than 1 km apart.";
  return `The two coordinates are about ${Math.round(distance).toLocaleString("en-US")} km apart.`;
}

export default async function AdminPage({ params, searchParams }: AdminPageProps) {
  const [{ adminPath }, query] = await Promise.all([params, searchParams]);
  const configuredPath = process.env.ADMIN_PATH;

  if (!configuredPath || adminPath !== configuredPath) notFound();

  const rawPage = firstQueryValue(query.page);
  const page = Math.max(1, Number.parseInt(rawPage ?? "1", 10) || 1);
  const clearedRaw = firstQueryValue(query.cleared);
  const clearedCount =
    clearedRaw !== undefined ? Number.parseInt(clearedRaw, 10) : null;
  const clearError = firstQueryValue(query.clearError);
  const { visits, total, error } = await getVisits(page, PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div lang="en" className="min-h-screen bg-slate-50 text-slate-900">
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-12">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-emerald-700">
              PRIVATE LOG
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.04em]">Visit log</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Locations are IP-based estimates and may differ from actual
              positions. Total {total.toLocaleString("en-US")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`?page=${page}`}
              className="inline-flex w-fit rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-100"
            >
              Refresh
            </a>
            <AdminClearVisitsButton
              key={`${clearedCount ?? ""}-${clearError ?? ""}-${page}`}
              adminPath={adminPath}
              disabled={Boolean(error)}
            />
          </div>
        </header>

        {clearError && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <strong className="font-bold">Could not clear visits.</strong>
            <p className="mt-1 break-words">{clearError}</p>
          </div>
        )}

        {clearedCount !== null && !Number.isNaN(clearedCount) && !clearError && (
          <ClearSuccessBanner clearedCount={clearedCount} />
        )}

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm leading-6 text-rose-800"
          >
            <strong className="font-bold">Could not load visits.</strong>
            <p className="mt-1 break-words">{error}</p>
            <p className="mt-2">
              Check Supabase migrations and environment variables.
            </p>
          </div>
        )}

        {!error && visits.length === 0 && (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
            <p className="text-lg font-semibold text-slate-700">No visits yet.</p>
            <p className="mt-2 text-sm text-slate-500">
              Records appear when someone opens a public landing page.
            </p>
          </div>
        )}

        <VisitList
          visits={visits}
          formatVisitDate={formatVisitDate}
          formatDistance={formatDistance}
        />

        {totalPages > 1 && (
          <nav
            aria-label="Visit pagination"
            className="mt-8 flex items-center justify-center gap-4"
          >
            {page > 1 ? (
              <a
                href={`?page=${page - 1}`}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-100"
              >
                ← Previous
              </a>
            ) : (
              <span className="px-4 py-2.5 text-sm text-slate-300">← Previous</span>
            )}
            <span className="text-sm text-slate-500">
              {page} / {totalPages}
            </span>
            {page < totalPages ? (
              <a
                href={`?page=${page + 1}`}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-100"
              >
                Next →
              </a>
            ) : (
              <span className="px-4 py-2.5 text-sm text-slate-300">Next →</span>
            )}
          </nav>
        )}

        <footer className="mt-12 border-t border-slate-200 pt-6 text-xs leading-5 text-slate-400">
          <p>
            This page is only protected by a secret URL. Do not share the address.
          </p>
          <p className="mt-2">
            This product includes GeoLite2 Data created by MaxMind, available from{" "}
            <a
              href="https://www.maxmind.com"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              maxmind.com
            </a>
            .
          </p>
        </footer>
      </main>
    </div>
  );
}

function ClearSuccessBanner({ clearedCount }: { clearedCount: number }) {
  return (
    <div
      role="status"
      className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
    >
      {clearedCount === 0 ? (
        <p>No visit records to delete.</p>
      ) : (
        <p>
          Deleted <strong>{clearedCount.toLocaleString("en-US")}</strong> visit
          record{clearedCount === 1 ? "" : "s"}.
        </p>
      )}
    </div>
  );
}

type Visit = Awaited<ReturnType<typeof getVisits>>["visits"][number];

function VisitList({
  visits,
  formatVisitDate,
  formatDistance,
}: {
  visits: Visit[];
  formatVisitDate: (value: string) => string;
  formatDistance: (distance: number) => string;
}) {
  return (
    <div className="mt-8 space-y-5">
      {visits.map((visit) => {
        const distance = distanceInKilometers(
          visit.maxmind_result,
          visit.ipwhois_result,
        );
        return (
          <article
            key={visit.id}
            className="rounded-3xl border border-slate-200 bg-slate-100/60 p-4 sm:p-6"
          >
            <div className="flex flex-col gap-2 px-1 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <time className="text-base font-bold text-slate-800">
                  {formatVisitDate(visit.created_at)}
                </time>
                <p className="mt-1 text-xs text-slate-400">
                  UTC · ID {visit.id} · Entry path{" "}
                  <span className="font-mono text-slate-500">
                    {visit.entry_path ?? "/"}
                  </span>
                </p>
              </div>
              <div className="w-fit rounded-lg bg-slate-200/70 px-3 py-2 font-mono text-xs text-slate-700">
                {visit.ip_address ?? "IP unavailable"}
              </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-2">
              <LookupResultCard result={visit.maxmind_result} />
              <LookupResultCard result={visit.ipwhois_result} />
            </div>

            {distance !== null && (
              <p className="mt-3 px-1 text-xs font-medium text-slate-500">
                {formatDistance(distance)}
              </p>
            )}
          </article>
        );
      })}
    </div>
  );
}