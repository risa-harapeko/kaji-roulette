/** ルーレット画面の処理（要件 FR-05〜07、FR-12） */
import { allocate, MAX_SELECTED, MIN_SELECTED } from "./allocate";
import { toLocalDate } from "./storage";
import type { Chore, Person, TodayResult } from "./types";

/** 回せないときの理由。回せるなら null */
export function selectionError(count: number): string | null {
  if (count < MIN_SELECTED) {
    return `${MIN_SELECTED}件以上選んでください`;
  }
  if (count > MAX_SELECTED) {
    return `選べるのは${MAX_SELECTED}件までです。あと${count - MAX_SELECTED}件外してください`;
  }
  return null;
}

export function totalPoints(items: readonly { points: number }[]): number {
  return items.reduce((sum, item) => sum + item.points, 0);
}

export function createTodayResult(
  chores: Chore[],
  now: Date = new Date(),
  random: () => number = Math.random,
): TodayResult {
  return { date: toLocalDate(now), assignments: allocate(chores, random) };
}

/** 完了チェックが1つもない間だけ、やり直せる */
export function canRedo(result: TodayResult): boolean {
  return !result.assignments.some((a) => a.done);
}

/* ここから演出の時間割（FR-06）。単位はミリ秒 */

/** 1つの家事が切り替わっている時間 */
export const SPIN_MS = 1200;
/** 全体の上限 */
export const MAX_TOTAL_MS = 10000;

/** 名前が切り替わる時刻。間隔をだんだん広げる */
export const FLIP_TIMES: readonly number[] = (() => {
  const times = [0];
  for (let gap = 60; times[times.length - 1] + gap <= SPIN_MS; gap *= 1.25) {
    times.push(times[times.length - 1] + gap);
  }
  return times;
})();

/** index 番目の家事が回り始める時刻。件数が多いときは重ねて始める */
export function spinStart(index: number, count: number): number {
  if (count <= 1) return 0;
  return index * Math.min(SPIN_MS, (MAX_TOTAL_MS - SPIN_MS) / (count - 1));
}

/** 全ての家事が止まる時刻 */
export function spinTotal(count: number): number {
  return spinStart(count - 1, count) + SPIN_MS;
}

export type SpinView =
  | { status: "waiting" }
  | { status: "spinning"; person: Person }
  | { status: "stopped"; person: Person };

/** 経過時間から、1つの家事の表示を決める。最後は final で止まる */
export function spinView(
  elapsed: number,
  index: number,
  count: number,
  final: Person,
): SpinView {
  const t = elapsed - spinStart(index, count);
  if (t < 0) return { status: "waiting" };
  if (t >= SPIN_MS) return { status: "stopped", person: final };

  const passed = FLIP_TIMES.filter((time) => time <= t).length - 1;
  const remaining = FLIP_TIMES.length - 1 - passed;
  const other: Person = final === "A" ? "B" : "A";
  return { status: "spinning", person: remaining % 2 === 0 ? final : other };
}
