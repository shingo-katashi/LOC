import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Novy God Podarki — распродажа",
    template: "%s | Novy God Podarki",
  },
  description:
    "Роскошные новогодние подарки со скидкой до 70%. Премиальная распродажа к Новому году.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}