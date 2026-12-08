import type { Metadata } from "next";
import Link from "next/link";
import { ChoresScreen } from "./ChoresScreen";

export const metadata: Metadata = {
  title: "家事リスト｜ふたりの家事ルーレット",
};

export default function ChoresPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-5">
      <Link href="/" className="btn self-start">
        ← ホームへ
      </Link>
      <h1 className="heading">
        <span aria-hidden="true">📝 </span>家事リスト
      </h1>
      <ChoresScreen />
    </main>
  );
}
