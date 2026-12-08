/** 今日の結果の集計と完了チェック（要件 FR-08〜10） */
import { totalPoints } from "./roulette";
import type { Assignment, Person, TodayResult } from "./types";

export type PersonSummary = { items: Assignment[]; total: number };

export type Summary = Record<Person, PersonSummary> & { diff: number };

export function summarize(assignments: Assignment[]): Summary {
  const of = (person: Person): PersonSummary => {
    const items = assignments.filter((a) => a.person === person);
    return { items, total: totalPoints(items) };
  };
  const A = of("A");
  const B = of("B");
  return { A, B, diff: Math.abs(A.total - B.total) };
}

/** 1つの家事の完了を切り替えた、新しい結果を返す */
export function setDone(
  result: TodayResult,
  choreId: string,
  done: boolean,
): TodayResult {
  return {
    ...result,
    assignments: result.assignments.map((a) =>
      a.choreId === choreId ? { ...a, done } : a,
    ),
  };
}

export function countDone(assignments: Assignment[]): number {
  return assignments.filter((a) => a.done).length;
}

export function isAllDone(assignments: Assignment[]): boolean {
  return assignments.length > 0 && assignments.every((a) => a.done);
}
