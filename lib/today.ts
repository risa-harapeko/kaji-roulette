/** 今日の結果の集計（要件 FR-08） */
import { totalPoints } from "./roulette";
import type { Assignment, Person } from "./types";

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
