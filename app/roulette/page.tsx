import type { Metadata } from "next";
import Link from "next/link";
import { RouletteScreen } from "./RouletteScreen";

export const metadata: Metadata = {
  title: "ルーレット｜ふたりの家事ルーレット",
};

export default function RoulettePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-5">
      <Link href="/" className="btn self-start">
        ← ホームへ
      </Link>
      <h1 className="heading">
        <span aria-hidden="true">🎯 </span>ルーレット
      </h1>
      <RouletteScreen />
    </main>
  );
}
