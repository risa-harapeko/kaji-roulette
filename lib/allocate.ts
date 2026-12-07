import type { Assignment, Chore } from "./types";

export const MIN_SELECTED = 2;
export const MAX_SELECTED = 12;

/**
 * 今日選んだ家事を、2人の合計ポイントの差が最小になるように割り振る（要件 第6章）。
 * 差が最小になる組み合わせが複数あるときは、random で1つ選ぶ。
 * 戻り値は入力と同じ順。
 */
export function allocate(
  chores: Chore[],
  random: () => number = Math.random,
): Assignment[] {
  const n = chores.length;
  if (n < MIN_SELECTED || n > MAX_SELECTED) {
    throw new RangeError(
      `家事は${MIN_SELECTED}件以上${MAX_SELECTED}件以下で割り振ってください（${n}件）`,
    );
  }

  const total = chores.reduce((sum, c) => sum + c.points, 0);
  let minDiff = Infinity;
  let candidates: number[] = [];

  // ビットが立った家事を A、それ以外を B とする。
  // 0（全員B）と 2^n - 1（全員A）は、どちらかが0件になるので除く。
  const full = (1 << n) - 1;
  for (let mask = 1; mask < full; mask++) {
    let sumA = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) sumA += chores[i].points;
    }
    const diff = Math.abs(sumA - (total - sumA));
    if (diff < minDiff) {
      minDiff = diff;
      candidates = [mask];
    } else if (diff === minDiff) {
      candidates.push(mask);
    }
  }

  const index = Math.min(
    candidates.length - 1,
    Math.floor(random() * candidates.length),
  );
  const chosen = candidates[index];

  return chores.map((c, i) => ({
    choreId: c.id,
    name: c.name,
    points: c.points,
    person: chosen & (1 << i) ? "A" : "B",
    done: false,
  }));
}
