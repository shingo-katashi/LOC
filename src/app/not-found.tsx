import Link from "next/link";

export default function NotFound() {
  return (
    <main className="promo-page grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-sm font-bold tracking-[0.2em] text-[#e8c877]">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#fff8ee]">
          Страница не найдена
        </h1>
        <p className="mt-3 text-sm text-[#f3e6d8]/65">
          Возможно, адрес был изменён или введён неверно.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block text-sm font-semibold text-[#f4d58d] underline decoration-[#d4af37]/40 underline-offset-4 hover:text-[#fceabb]"
        >
          На главную
        </Link>
      </div>
    </main>
  );
}