import { describe, expect, it } from "vitest";
import {
  addChore,
  checkChoreName,
  checkPersonName,
  createChoreId,
  MAX_CHORES,
  removeChore,
  updateChore,
} from "./chores";
import type { Chore } from "./types";

const chore = (id: string, name = "皿洗い"): Chore => ({
  id,
  name,
  points: 3,
});

describe("名前のチェック", () => {
  it("前後の空白を除く", () => {
    expect(checkPersonName("　はな ")).toEqual({ ok: true, value: "はな" });
  });

  it.each(["", "   ", "　"])("空（%j）は理由を返す", (raw) => {
    expect(checkPersonName(raw)).toEqual({
      ok: false,
      error: "名前を入力してください",
    });
    expect(checkChoreName(raw)).toEqual({
      ok: false,
      error: "家事名を入力してください",
    });
  });

  it("名前は10文字、家事名は20文字まで", () => {
    expect(checkPersonName("あ".repeat(10)).ok).toBe(true);
    expect(checkPersonName("あ".repeat(11)).ok).toBe(false);
    expect(checkChoreName("あ".repeat(20)).ok).toBe(true);
    expect(checkChoreName("あ".repeat(21)).ok).toBe(false);
  });

  it("絵文字は1文字と数える", () => {
    expect(checkPersonName("🧹".repeat(10)).ok).toBe(true);
  });
});

describe("追加・編集・削除", () => {
  it("末尾に追加する", () => {
    expect(addChore([chore("1")], chore("2")).map((c) => c.id)).toEqual([
      "1",
      "2",
    ]);
  });

  it(`${MAX_CHORES}件を超えて追加しない`, () => {
    const full = Array.from({ length: MAX_CHORES }, (_, i) => chore(`${i}`));
    expect(addChore(full, chore("x"))).toBe(full);
  });

  it("同じ id の家事だけを置き換える", () => {
    const result = updateChore(
      [chore("1"), chore("2")],
      chore("2", "ゴミ出し"),
    );
    expect(result.map((c) => c.name)).toEqual(["皿洗い", "ゴミ出し"]);
  });

  it("同じ id の家事だけを削除する", () => {
    expect(removeChore([chore("1"), chore("2")], "1")).toEqual([chore("2")]);
  });

  it("id は重ならない", () => {
    const ids = new Set(Array.from({ length: 100 }, createChoreId));
    expect(ids.size).toBe(100);
  });
});
