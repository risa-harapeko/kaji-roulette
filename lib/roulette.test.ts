import { describe, expect, it } from "vitest";
import {
  canRedo,
  createTodayResult,
  FLIP_TIMES,
  MAX_TOTAL_MS,
  selectionError,
  SPIN_MS,
  spinStart,
  spinTotal,
  spinView,
  totalPoints,
} from "./roulette";
import type { Chore } from "./types";

const chores: Chore[] = [
  { id: "c1", name: "皿洗い", points: 3 },
  { id: "c2", name: "洗濯", points: 2 },
  { id: "c3", name: "ゴミ出し", points: 1 },
];
const counts = Array.from({ length: 11 }, (_, i) => i + 2); // 2〜12

describe("選択（FR-05）", () => {
  it.each([0, 1])("%i件は回せない", (n) => {
    expect(selectionError(n)).toBe("2件以上選んでください");
  });

  it.each([2, 12])("%i件は回せる", (n) => {
    expect(selectionError(n)).toBeNull();
  });

  it("13件は、外す数を示す", () => {
    expect(selectionError(13)).toBe(
      "選べるのは12件までです。あと1件外してください",
    );
  });

  it("合計ポイント", () => {
    expect(totalPoints([])).toBe(0);
    expect(totalPoints(chores)).toBe(6);
  });
});

describe("今日の結果（FR-07, 12）", () => {
  const now = new Date(2026, 11, 8, 23, 59);

  it("ローカル日付で、渡した家事だけを割り振る", () => {
    const result = createTodayResult(chores, now, () => 0);
    expect(result.date).toBe("2026-12-08");
    expect(result.assignments.map((a) => a.choreId)).toEqual([
      "c1",
      "c2",
      "c3",
    ]);
    const sum = (p: string) =>
      totalPoints(result.assignments.filter((a) => a.person === p));
    expect(sum("A")).toBe(3);
    expect(sum("B")).toBe(3);
  });

  it("完了チェックが付いたら、やり直せない", () => {
    const result = createTodayResult(chores, now);
    expect(canRedo(result)).toBe(true);
    result.assignments[1].done = true;
    expect(canRedo(result)).toBe(false);
  });
});

describe("演出の時間割（FR-06）", () => {
  it("1件は1〜2秒", () => {
    expect(SPIN_MS).toBeGreaterThanOrEqual(1000);
    expect(SPIN_MS).toBeLessThanOrEqual(2000);
  });

  it.each(counts)("%i件でも全体は10秒以内で、順に回り始める", (n) => {
    expect(spinTotal(n)).toBeLessThanOrEqual(MAX_TOTAL_MS);
    for (let i = 1; i < n; i++) {
      expect(spinStart(i, n)).toBeGreaterThan(spinStart(i - 1, n));
    }
  });

  it("切り替えの間隔はだんだん広くなる", () => {
    const gaps = FLIP_TIMES.slice(1).map((t, i) => t - FLIP_TIMES[i]);
    expect(gaps.length).toBeGreaterThan(3);
    gaps.slice(1).forEach((gap, i) => expect(gap).toBeGreaterThan(gaps[i]));
    expect(FLIP_TIMES.at(-1)).toBeLessThanOrEqual(SPIN_MS);
  });

  it.each(["A", "B"] as const)("最後は割り振られた %s で止まる", (final) => {
    expect(spinView(FLIP_TIMES.at(-1)!, 0, 2, final)).toEqual({
      status: "spinning",
      person: final,
    });
    expect(spinView(SPIN_MS, 0, 2, final)).toEqual({
      status: "stopped",
      person: final,
    });
  });

  it("切り替わりのたびに担当が入れ替わる", () => {
    const people = FLIP_TIMES.map((t) => {
      const view = spinView(t, 0, 2, "A");
      return view.status === "spinning" ? view.person : null;
    });
    people.slice(1).forEach((p, i) => expect(p).not.toBe(people[i]));
  });

  it("順番が来るまでは待つ", () => {
    expect(spinView(0, 1, 2, "A")).toEqual({ status: "waiting" });
  });
});
