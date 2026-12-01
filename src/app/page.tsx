import { after } from "next/server";
import { headers } from "next/headers";
import { getDailyFact } from "@/lib/facts";
import { getClientIp } from "@/lib/geoip/ip";
import { recordVisit } from "@/lib/visits";

export const dynamic = "force-dynamic";

function SproutIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className="h-6 w-6" fill="none">
      <path d="M16 25V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 16C9 16 6 12 6 6c7 0 10 4 10 10Z" fill="currentColor" opacity=".9" />
      <path d="M16 20c7 0 10-4 10-10-7 0-10 4-10 10Z" fill="currentColor" opacity=".55" />
    </svg>
  );
}

export default async function Home() {
  const requestHeaders = await headers();
  const ip = getClientIp(requestHeaders);
  const fact = getDailyFact();
  const today = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(new Date());

  after(async () => {
    await recordVisit(ip);
  });

  return (
    <div className="paper-grain min-h-screen overflow-hidden">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-12">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-semibold tracking-[-0.03em]">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#dbe8ce] text-[#315d44]">
              <SproutIcon />
            </span>
            <span className="text-lg">오늘의 작은 발견</span>
          </div>
          <span className="hidden rounded-full border border-[#173c36]/10 px-4 py-2 text-xs font-medium text-[#173c36]/55 sm:block">
            매일 하나의 이야기
          </span>
        </header>

        <main className="flex flex-1 items-center justify-center py-14 sm:py-20">
          <article className="fact-card relative w-full max-w-3xl overflow-hidden rounded-[2rem] border border-white/80 bg-[#fffef9]/90 px-6 py-9 sm:px-12 sm:py-14">
            <div className="absolute right-0 top-0 h-36 w-36 translate-x-1/3 -translate-y-1/3 rounded-full bg-[#e8eddc]" />
            <div className="relative">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-[#eaf0df] px-3.5 py-1.5 text-xs font-bold tracking-[0.16em] text-[#52704d]">
                  {fact.category}
                </span>
                <time className="text-sm font-medium text-[#173c36]/45">{today}</time>
              </div>

              <p className="mt-12 text-xs font-bold tracking-[0.24em] text-[#b17b4f] sm:mt-16">
                DID YOU KNOW?
              </p>
              <h1 className="mt-4 max-w-xl text-[2rem] font-bold leading-[1.25] tracking-[-0.055em] text-[#173c36] sm:text-[2.8rem]">
                {fact.title}
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-[#36534d] sm:text-lg sm:leading-9">
                {fact.body}
              </p>

              <div className="mt-10 border-t border-[#173c36]/10 pt-7 sm:mt-14">
                <p className="text-xs font-bold tracking-[0.18em] text-[#173c36]/40">
                  잠깐 생각해 보기
                </p>
                <p className="mt-2.5 text-base font-semibold tracking-[-0.02em] text-[#173c36]/80 sm:text-lg">
                  {fact.prompt}
                </p>
              </div>
            </div>
          </article>
        </main>

        <footer className="flex flex-col items-center justify-between gap-2 text-center text-xs text-[#173c36]/40 sm:flex-row sm:text-left">
          <p>일상에 작은 호기심을 더해 보세요.</p>
          <p>내일, 또 다른 이야기가 기다립니다.</p>
        </footer>
      </div>
    </div>
  );
}
