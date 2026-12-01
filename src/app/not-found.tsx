import Link from "next/link";

export default function NotFound() {
  return (
    <main className="paper-grain grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-sm font-bold tracking-[0.2em] text-[#52704d]">404</p>
        <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em]">페이지를 찾을 수 없습니다.</h1>
        <p className="mt-3 text-sm text-[#173c36]/55">주소가 바뀌었거나 잘못 입력되었을 수 있습니다.</p>
        <Link href="/" className="mt-8 inline-flex rounded-full bg-[#173c36] px-6 py-3 text-sm font-semibold text-white hover:bg-[#245249]">
          오늘의 이야기로 돌아가기
        </Link>
      </div>
    </main>
  );
}
