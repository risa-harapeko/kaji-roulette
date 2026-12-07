import { describe, expect, it } from "vitest";
import { allocate } from "./allocate";
import type { Assignment, Chore, ChorePoints } from "./types";

function makeChores(points: number[]): Chore[] {
  return points.map((p, i) => ({
    id: `c${i}`,
    name: `家事${i}`,
    points: p as ChorePoints,
  }));
}

function sumOf(result: Assignment[], person: "A" | "B"): number {
  return result
    .filter((a) => a.person === person)
    .reduce((s, a) => s + a.points, 0);
}

function diffOf(result: Assignment[]): number {
  return Math.abs(sumOf(result, "A") - sumOf(result, "B"));
}

/** 担当ごとのポイントを小さい順に並べ、2人分を並べ替えて比べやすくする */
function groups(result: Assignment[]): number[][] {
  return (["A", "B"] as const)
    .map((p) =>
      result
        .filter((a) => a.person === p)
        .map((a) => a.points)
        .sort((x, y) => x - y),
    )
    .sort((x, y) => x.length - y.length || x[0] - y[0]);
}

function expectValid(chores: Chore[], result: Assignment[]) {
  expect(result).toHaveLength(chores.length);
  expect(result.map((a) => a.choreId)).toEqual(chores.map((c) => c.id));
  expect(result.some((a) => a.person === "A")).toBe(true);
  expect(result.some((a) => a.person === "B")).toBe(true);
}

describe("allocate（要件 6.3 の例）", () => {
  it.each([
    { points: [3, 3], diff: 0, split: [[3], [3]] },
    { points: [5, 1, 1, 1, 1, 1], diff: 0, split: [[5], [1, 1, 1, 1, 1]] },
    { points: [5, 4, 3, 2, 1, 1], diff: 0, split: null },
    { points: [5, 2], diff: 3, split: [[2], [5]] },
    { points: [4, 3, 3], diff: 2, split: [[4], [3, 3]] },
  ])("$points → 差 $diff", ({ points, diff, split }) => {
    const chores = makeChores(points);
    // 候補が複数あっても、どれを選んでも条件を満たすことを確認する
    for (const r of [0, 0.5, 0.999]) {
      const result = allocate(chores, () => r);
      expectValid(chores, result);
      expect(diffOf(result)).toBe(diff);
      if (split) expect(groups(result)).toEqual(split);
    }
  });

  it("5, 4, 3, 2, 1, 1 は 8 対 8 になる", () => {
    const result = allocate(makeChores([5, 4, 3, 2, 1, 1]));
    expect(sumOf(result, "A")).toBe(8);
    expect(sumOf(result, "B")).toBe(8);
  });
});

describe("allocate（その他）", () => {
  it("合計が奇数のときは差が1になる", () => {
    const result = allocate(makeChores([3, 2, 2]));
    expect(diffOf(result)).toBe(1);
  });

  it("2件未満・13件以上では例外を投げる", () => {
    expect(() => allocate(makeChores([]))).toThrow(RangeError);
    expect(() => allocate(makeChores([3]))).toThrow(RangeError);
    expect(() => allocate(makeChores(Array(13).fill(1)))).toThrow(RangeError);
  });

  it("12件でも割り振れる", () => {
    const chores = makeChores([5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 1, 5]);
    const result = allocate(chores);
    expectValid(chores, result);
    expect(diffOf(result)).toBe(0); // 合計36 → 18対18
  });

  it("random によって、最小差の別の組み合わせが選ばれる", () => {
    const chores = makeChores([3, 3, 3, 3]);
    const first = allocate(chores, () => 0);
    const last = allocate(chores, () => 0.999);
    expect(diffOf(first)).toBe(0);
    expect(diffOf(last)).toBe(0);
    expect(first.map((a) => a.person)).not.toEqual(last.map((a) => a.person));
  });

  it("random が 1 を返しても範囲外にならない", () => {
    const result = allocate(makeChores([3, 3]), () => 1);
    expect(diffOf(result)).toBe(0);
  });

  it("家事名とポイントをコピーし、完了は false で始まる", () => {
    const chores = makeChores([4, 2, 1]);
    const result = allocate(chores);
    result.forEach((a, i) => {
      expect(a.name).toBe(chores[i].name);
      expect(a.points).toBe(chores[i].points);
      expect(a.done).toBe(false);
    });
  });
});
