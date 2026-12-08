"use client";

import Link from "next/link";
import { PersonBadge } from "@/components/PersonBadge";
import { StorageNotice } from "@/components/StorageNotice";
import { useStoredData } from "@/components/useStoredData";
import { summarize } from "@/lib/today";
import type { Person } from "@/lib/types";

const PEOPLE: readonly Person[] = ["A", "B"];
const BAR_COLORS = { A: "bg-person-a", B: "bg-person-b" } as const;

export function TodayScreen() {
  const data = useStoredData();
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

  const summary = summarize(today.assignments);
  const max = Math.max(summary.A.total, summary.B.total);

  return (
    <>
      {!canSave && <StorageNotice />}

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
          <h2 className="subheading">
            <PersonBadge
              person={person}
              name={`${settings.names[person]}の担当`}
            />
          </h2>
          <ul className="divide-ink/20 flex flex-col divide-y-2">
            {summary[person].items.map((a) => (
              <li
                key={a.choreId}
                className="flex items-center justify-between gap-3 py-3"
              >
                <span className="text-lg font-extrabold break-all">
                  {a.name}
                </span>
                <span className="shrink-0 text-sm font-extrabold">
                  めんどう度 {a.points}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
