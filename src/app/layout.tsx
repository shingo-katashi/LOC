import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "오늘의 작은 발견",
    template: "%s | 오늘의 작은 발견",
  },
  description: "일상에 작은 호기심을 더하는 오늘의 이야기",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
