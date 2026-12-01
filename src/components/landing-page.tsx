import Image from "next/image";
import { promoHighlights, promoProducts } from "@/lib/promo-content";

export function LandingPage() {
  const seasonLabel = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="promo-page min-h-screen text-[#f8f0e4]">
      <div
        className="promo-sparkle pointer-events-none fixed inset-0 opacity-35"
        aria-hidden
      />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <p className="text-xs font-semibold tracking-[0.35em] text-[#e8c877] uppercase">
          Novy God Podarki
        </p>
        <p className="hidden text-xs tracking-wide text-[#f8f0e4]/60 sm:block">
          {seasonLabel}
        </p>
      </header>

      <section className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8">
        <div className="promo-hero relative overflow-hidden rounded-[2rem] border border-[#d4af37]/35 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)]">
          <Image
            src="/promo/hero.png"
            alt=""
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 1152px"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1a0508]/92 via-[#2a0810]/78 to-[#1a0508]/88" />

          <div className="relative grid min-h-[min(520px,78vh)] grid-cols-1 items-center gap-6 p-6 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)_minmax(0,0.85fr)] sm:p-10">
            <div className="hidden sm:block">
              <Image
                src="/promo/ornament-left.png"
                alt=""
                width={300}
                height={450}
                className="mx-auto h-auto w-full max-w-[220px] opacity-95 drop-shadow-2xl"
              />
            </div>

            <div className="text-center">
              <p className="text-xs font-bold tracking-[0.4em] text-[#f4d58d] uppercase">
                К Новому году
              </p>
              <h1 className="promo-title mt-4 text-[clamp(2rem,6vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-[#fff8ee]">
                Роскошные подарки
                <span className="mt-2 block bg-gradient-to-r from-[#fceabb] via-[#f8d878] to-[#e6b84a] bg-clip-text text-transparent">
                  со скидкой до 70%
                </span>
              </h1>
              <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-[#f3e6d8]/90 sm:text-lg">
                Эксклюзивная распродажа премиальных новогодних коллекций. Подарки,
                которые создают настроение праздника.
              </p>
              <p className="mt-6 inline-flex rounded-full border border-[#d4af37]/50 bg-[#3a1018]/80 px-5 py-2 text-sm font-semibold tracking-wide text-[#f8d878]">
                Только ограниченное время
              </p>
            </div>

            <div className="hidden sm:block">
              <Image
                src="/promo/ornament-right.png"
                alt=""
                width={300}
                height={450}
                className="mx-auto h-auto w-full max-w-[220px] opacity-95 drop-shadow-2xl"
              />
            </div>
          </div>
        </div>

        <div className="relative mx-auto mt-10 max-w-4xl">
          <Image
            src="/promo/divider-gold.png"
            alt=""
            width={1200}
            height={120}
            className="h-auto w-full opacity-90"
          />
        </div>

        <ul className="mx-auto mt-10 grid max-w-3xl gap-3 text-center text-sm text-[#f0e2d4]/85 sm:grid-cols-2">
          {promoHighlights.map((line) => (
            <li
              key={line}
              className="rounded-full border border-[#c9a227]/25 bg-[#2c0a12]/55 px-4 py-2.5 backdrop-blur-sm"
            >
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
        <h2 className="text-center text-sm font-bold tracking-[0.3em] text-[#e8c877] uppercase">
          Избранные предложения
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {promoProducts.map((product) => (
            <article
              key={product.title}
              className="promo-card group overflow-hidden rounded-3xl border border-[#d4af37]/30 bg-[#1f0810]/80 shadow-xl"
            >
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={product.image}
                  alt=""
                  fill
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <span className="absolute right-3 top-3 rounded-full bg-[#8b0f1f] px-3 py-1 text-sm font-bold text-[#ffe8c8] shadow-lg">
                  {product.discount}
                </span>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold text-[#fff5ea]">{product.title}</h3>
                <p className="mt-1 text-xs text-[#e8d5c4]/70">{product.subtitle}</p>
                <div className="mt-4 flex items-baseline gap-3">
                  <p className="text-2xl font-bold text-[#f4d58d]">{product.price}</p>
                  <p className="text-sm text-[#c9b8a8]/55 line-through">{product.wasPrice}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mx-auto mt-12 max-w-2xl text-center text-xs leading-6 text-[#d8c8b8]/50">
          Информация носит рекламный характер. Цены и наличие могут отличаться.
          Акция действует в рамках новогодней кампании.
        </p>
      </section>
    </div>
  );
}