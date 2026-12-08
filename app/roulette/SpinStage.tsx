"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PersonBadge } from "@/components/PersonBadge";
import { spinStart, spinTotal, spinView } from "@/lib/roulette";
import type { Assignment, Settings } from "@/lib/types";

/** 全部止まってから /today へ移るまでの時間 */
const WAIT_MS = 1000;
/** 簡略版で、担当を見せておく時間 */
const REDUCED_WAIT_MS = 1500;

/** ルーレットの演出（FR-06）。結果は保存済みで、ここは見せるだけ */
export function SpinStage({
  assignments,
  names,
  saved,
}: {
  assignments: Assignment[];
  names: Settings["names"];
  saved: boolean;
}) {
  const router = useRouter();
  // この部品はボタンを押した後にだけ描くので、window を読める
  const [reduced] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const count = assignments.length;
  const total = spinTotal(count);
  const [elapsed, setElapsed] = useState(reduced ? total : 0);
  const [skipped, setSkipped] = useState(false);
  const finished = skipped || elapsed >= total;
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  // いま回り始めた家事の番号
  const current = assignments.reduce(
    (last, _, i) => (elapsed >= spinStart(i, count) ? i : last),
    0,
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (reduced || skipped) return;
    const start = performance.now();
    const timer = setInterval(() => {
      const t = performance.now() - start;
      setElapsed(t);
      if (t >= total) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [reduced, skipped, total]);

  // 件数が多いときは、回っている家事が見える位置まで送る
  useEffect(() => {
    if (reduced) return;
    rows.current[current]?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [reduced, current]);

  useEffect(() => {
    // 保存できていないときは、移ると結果が消えるので留まる
    if (!finished || !saved) return;
    const timer = setTimeout(
      () => router.push("/today"),
      reduced ? REDUCED_WAIT_MS : WAIT_MS,
    );
    return () => clearTimeout(timer);
  }, [finished, saved, reduced, router]);

  function skip() {
    if (saved) router.push("/today");
    else setSkipped(true);
  }

  return (
    <>
      <p className="subheading text-center" role="status">
        {finished ? "決まりました！" : "ルーレット中…"}
      </p>

      <ul className="flex flex-col gap-4">
        {assignments.map((a, i) => {
          // 時間が進み切ったら（スキップ・簡略版を含む）、全て確定
          const view = finished
            ? ({ status: "stopped", person: a.person } as const)
            : spinView(elapsed, i, count, a.person);
          return (
            <li
              key={a.choreId}
              ref={(el) => {
                rows.current[i] = el;
              }}
              data-status={view.status}
              className="card flex scroll-mb-28 flex-col items-center gap-2"
            >
              <span className="text-lg font-extrabold break-all">{a.name}</span>
              <span
                className={`flex min-h-10 items-center ${
                  view.status === "stopped" && !reduced ? "pop" : ""
                }`}
                // 切り替わっている間の名前は、読み上げない
                aria-hidden={view.status !== "stopped"}
              >
                {view.status === "waiting" ? (
                  <span className="border-ink rounded-full border-[3px] border-dashed px-5 py-1 font-black">
                    ？
                  </span>
                ) : (
                  <PersonBadge person={view.person} name={names[view.person]} />
                )}
              </span>
            </li>
          );
        })}
      </ul>

      {(saved || !finished) && (
        <button type="button" className="btn sticky bottom-3" onClick={skip}>
          スキップ
        </button>
      )}
    </>
  );
}
