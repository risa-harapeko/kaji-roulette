"use client";

import Link from "next/link";
import { StorageNotice } from "@/components/StorageNotice";
import { useStoredData } from "@/components/useStoredData";
import { MIN_SELECTED } from "@/lib/allocate";
import { homeStatus, type HomeStatus } from "@/lib/home";

const MENU = [
  {
    href: "/roulette",
    icon: "🎯",
    label: "ルーレット",
    description: "今日の家事を選んで回す",
    recommendedWhen: "ready",
  },
  {
    href: "/today",
    icon: "📊",
    label: "今日の結果",
    description: "担当を見てチェック",
    recommendedWhen: "result",
  },
  {
    href: "/chores",
    icon: "📝",
    label: "家事リスト",
    description: "名前と家事を登録する",
    recommendedWhen: "setup",
  },
] as const;

// 区切りの位置でだけ折り返す
const MESSAGES: Record<HomeStatus, readonly string[]> = {
  result: ["今日の分担は", "決まっています"],
  ready: ["まだ回していません"],
  setup: ["まだ回していません"],
};

export function HomeScreen() {
  const data = useStoredData();
  const status = data
    ? homeStatus(data.chores.length, data.today !== null)
    : null;

  return (
    <>
      {data && !data.canSave && <StorageNotice />}

      <section className="card text-center" role="status">
        <h2 className="text-sm font-extrabold">今日の状況</h2>
        <p className="subheading">
          {status === "result" && <span aria-hidden="true">🎉 </span>}
          {status
            ? MESSAGES[status].map((part) => (
                <span key={part} className="inline-block">
                  {part}
                </span>
              ))
            : "読み込み中…"}
        </p>
        {status === "setup" && (
          <p className="mt-1 font-bold">
            まず家事を{MIN_SELECTED}件以上登録してください
          </p>
        )}
      </section>

      <nav aria-label="メニュー">
        <ul className="flex flex-col gap-5">
          {MENU.map((item) => {
            const recommended = item.recommendedWhen === status;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`btn min-h-20 w-full justify-start gap-4 text-left ${
                    recommended ? "btn-primary" : ""
                  }`}
                >
                  <span aria-hidden="true" className="text-3xl">
                    {item.icon}
                  </span>
                  <span className="flex flex-1 flex-col">
                    <span className="text-xl">{item.label}</span>
                    <span className="text-sm font-bold">
                      {item.description}
                    </span>
                  </span>
                  {recommended && (
                    <span className="bg-card text-primary shrink-0 rounded-full px-2 py-1 text-xs">
                      おすすめ
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
