"use client";

import Link from "next/link";
import { useState } from "react";
import { PersonBadge } from "@/components/PersonBadge";
import { StorageNotice } from "@/components/StorageNotice";
import { refreshStoredData, useStoredData } from "@/components/useStoredData";
import { storage } from "@/lib/storage";
import { countDone, isAllDone, setDone, summarize } from "@/lib/today";
import type { Person } from "@/lib/types";

const PEOPLE: readonly Person[] = ["A", "B"];
const BAR_COLORS = { A: "bg-person-a", B: "bg-person-b" } as const;

export function TodayScreen() {
  const data = useStoredData();
  const [saveFailed, setSaveFailed] = useState(false);
  if (!data) return <p>読み込み中…</p>;

  const { today, settings, canSave } = data;

  if (!today) {
    return (
      <>
        {!canSave && <StorageNotice />}
        <div className="card flex flex-col items-center gap-4 text-center">
          <p className="subheading">
            <span aria-hidden="true">🎲 </span>まだ回していません
          </p>
          <Link href="/roulette" className="btn btn-primary">
            ルーレットへ
          </Link>
        </div>
      </>
    );
  }

  function toggle(choreId: string, done: boolean) {
    // 開いたまま日付が変わることがあるので、読み直してから保存する
    const current = storage.loadTodayResult();
    if (current) {
      setSaveFailed(
        !storage.saveTodayResult(setDone(current, choreId, done)),
      );
    }
    refreshStoredData();
  }

  const allDone = isAllDone(today.assignments);
  const summary = summarize(today.assignments);
  const max = Math.max(summary.A.total, summary.B.total);

  return (
    <>
      {(!canSave || saveFailed) && <StorageNotice />}

      <section className="card flex flex-col gap-4">
        <h2 className="subheading">
          <span aria-hidden="true">⚖️ </span>くらべる
        </h2>
        {PEOPLE.map((person) => (
          <div key={person} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <PersonBadge person={person} name={settings.names[person]} />
              <span className="shrink-0 text-lg font-black">
                {summary[person].total} ポイント
              </span>
            </div>
            <div
              aria-hidden="true"
              className="border-ink h-6 overflow-hidden rounded-full border-[3px]"
            >
              <div
                data-bar={person}
                className={`h-full ${BAR_COLORS[person]}`}
                style={{ width: `${(summary[person].total / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
        <p className="text-center text-xl font-black">
          差は{summary.diff}ポイント
          {summary.diff === 0 && (
            <span className="block">
              ぴったり同じ！<span aria-hidden="true">🎉</span>
            </span>
          )}
        </p>
      </section>

      {PEOPLE.map((person) => (
        <section key={person} className="card flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="subheading">
              <PersonBadge
                person={person}
                name={`${settings.names[person]}の担当`}
              />
            </h2>
            <p className="shrink-0 font-black">
              完了 {countDone(summary[person].items)}／
              {summary[person].items.length}
            </p>
          </div>
          <ul className="divide-ink/20 flex flex-col divide-y-2">
            {summary[person].items.map((a) => (
              <li key={a.choreId}>
                <label className="flex min-h-16 cursor-pointer items-center gap-3 py-2">
                  <input
                    type="checkbox"
                    className="accent-primary size-7 shrink-0"
                    checked={a.done}
                    onChange={(e) => toggle(a.choreId, e.target.checked)}
                  />
                  <span
                    className={`flex-1 text-lg font-extrabold break-all ${
                      a.done ? "line-through" : ""
                    }`}
                  >
                    {a.name}
                  </span>
                  <span className="flex shrink-0 flex-col items-end text-sm font-extrabold">
                    めんどう度 {a.points}
                    {a.done && <span>✓ 完了</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {/* 読み上げに伝わるよう、枠は常に置く */}
      <div role="status" className="sticky bottom-3">
        {allDone && (
          <p className="card pop bg-primary-soft text-center text-xl font-black">
            <span aria-hidden="true">🎉 </span>全部完了！
            <span className="block text-base">ふたりとも、おつかれさまでした！</span>
          </p>
        )}
      </div>
    </>
  );
}
