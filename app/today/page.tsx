import type { Metadata } from "next";
import Link from "next/link";
import { TodayScreen } from "./TodayScreen";

export const metadata: Metadata = {
  title: "今日の結果｜ふたりの家事ルーレット",
};

export default function TodayPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-5">
      <Link href="/" className="btn self-start">
        ← ホームへ
      </Link>
      <h1 className="heading">
        <span aria-hidden="true">📊 </span>今日の結果
      </h1>
      <TodayScreen />
    </main>
  );
}
