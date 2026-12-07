import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ふたりの家事ルーレット",
  description: "共働き夫婦が、今日の家事をゲーム感覚で公平に割り振るWebアプリ",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
