import { describe, expect, it } from "vitest";
import { countDone, isAllDone, setDone, summarize } from "./today";
import type { Assignment, Person } from "./types";

const item = (id: string, person: Person, points: number): Assignment => ({
  choreId: id,
  name: id,
  points,
  person,
  done: false,
});

describe("summarize（FR-08）", () => {
  it("担当ごとに分け、順番を保って合計と差を出す", () => {
    const s = summarize([
      item("1", "A", 5),
      item("2", "B", 2),
      item("3", "A", 1),
    ]);
    expect(s.A.items.map((a) => a.choreId)).toEqual(["1", "3"]);
    expect(s.B.items.map((a) => a.choreId)).toEqual(["2"]);
    expect(s.A.total).toBe(6);
    expect(s.B.total).toBe(2);
    expect(s.diff).toBe(4);
  });

  it("同じ合計なら差は0。Bが多くても差は正の値", () => {
    expect(summarize([item("1", "A", 3), item("2", "B", 3)]).diff).toBe(0);
    expect(summarize([item("1", "A", 2), item("2", "B", 5)]).diff).toBe(3);
  });
});

describe("完了チェック（FR-09, 10）", () => {
  const result = {
    date: "2026-12-08",
    assignments: [item("1", "A", 3), item("2", "B", 3)],
  };

  it("指定した1件だけを切り替え、元のデータは変えない", () => {
    const next = setDone(result, "2", true);
    expect(next.date).toBe(result.date);
    expect(next.assignments.map((a) => a.done)).toEqual([false, true]);
    expect(result.assignments.map((a) => a.done)).toEqual([false, false]);
    expect(setDone(next, "2", false)).toEqual(result);
  });

  it("完了数と、全部完了したかを判定する", () => {
    const one = setDone(result, "1", true);
    const both = setDone(one, "2", true);
    expect(countDone(result.assignments)).toBe(0);
    expect(countDone(one.assignments)).toBe(1);
    expect(isAllDone(one.assignments)).toBe(false);
    expect(isAllDone(both.assignments)).toBe(true);
    expect(isAllDone([])).toBe(false);
  });
});
