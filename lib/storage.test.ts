import { describe, expect, it } from "vitest";
import {
  createStorage,
  STORAGE_KEYS,
  storage,
  toLocalDate,
  type StorageBackend,
} from "./storage";
import type { Chore, Settings, TodayResult } from "./types";

function fakeBackend(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const backend: StorageBackend = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return { backend, data };
}

function make(initial?: Record<string, string>) {
  const { backend, data } = fakeBackend(initial);
  return { store: createStorage(() => backend), data };
}

const settings: Settings = { names: { A: "はな", B: "けん" } };
const chores: Chore[] = [{ id: "c1", name: "皿洗い", points: 3 }];
const result: TodayResult = {
  date: "2026-12-08",
  assignments: [
    { choreId: "c1", name: "皿洗い", points: 3, person: "A", done: true },
  ],
};
const sameDay = new Date(2026, 11, 8, 23, 59);
const nextDay = new Date(2026, 11, 9, 0, 0);

describe("初回", () => {
  it("名前は初期値、家事は空、結果はなし", () => {
    const { store } = make();
    expect(store.loadSettings()).toEqual({
      names: { A: "わたし", B: "パートナー" },
    });
    expect(store.loadChores()).toEqual([]);
    expect(store.loadTodayResult()).toBeNull();
  });
});

describe("保存と読み込み", () => {
  it("保存した内容がそのまま読める", () => {
    const { store, data } = make();
    expect(store.saveSettings(settings)).toBe(true);
    expect(store.saveChores(chores)).toBe(true);
    expect(store.saveTodayResult(result)).toBe(true);

    expect(store.loadSettings()).toEqual(settings);
    expect(store.loadChores()).toEqual(chores);
    expect(store.loadTodayResult(sameDay)).toEqual(result);
    expect([...data.keys()].sort()).toEqual(
      Object.values(STORAGE_KEYS).sort(),
    );
  });

  it("結果は配列で保存する", () => {
    const { store, data } = make();
    store.saveTodayResult(result);
    expect(JSON.parse(data.get(STORAGE_KEYS.results)!)).toEqual([result]);
  });

  it("保存できるかの確認は、余分なキーを残さない", () => {
    const { store, data } = make();
    expect(store.isStorageAvailable()).toBe(true);
    expect(data.size).toBe(0);
  });
});

describe("日付が変わったとき（FR-11）", () => {
  it("結果だけがなくなり、家事と名前は残る", () => {
    const { store } = make();
    store.saveSettings(settings);
    store.saveChores(chores);
    store.saveTodayResult(result);

    expect(store.loadTodayResult(nextDay)).toBeNull();
    expect(store.loadSettings()).toEqual(settings);
    expect(store.loadChores()).toEqual(chores);
  });

  it("toLocalDate は端末のローカル日付になる", () => {
    expect(toLocalDate(new Date(2026, 11, 8, 23, 59))).toBe("2026-12-08");
    expect(toLocalDate(new Date(2026, 11, 9, 0, 0))).toBe("2026-12-09");
    expect(toLocalDate(new Date(2027, 0, 1, 0, 0))).toBe("2027-01-01");
  });
});

describe("壊れたデータ", () => {
  it.each(["{", "null", "123", '"a"', "{}"])("%s は初期値にする", (raw) => {
    const { store } = make({
      [STORAGE_KEYS.settings]: raw,
      [STORAGE_KEYS.chores]: raw,
      [STORAGE_KEYS.results]: raw,
    });
    expect(store.loadSettings().names).toEqual({
      A: "わたし",
      B: "パートナー",
    });
    expect(store.loadChores()).toEqual([]);
    expect(store.loadTodayResult(sameDay)).toBeNull();
  });

  it("壊れた項目だけを捨てる", () => {
    const { store } = make({
      [STORAGE_KEYS.settings]: JSON.stringify({ names: { A: "はな", B: "" } }),
      [STORAGE_KEYS.chores]: JSON.stringify([
        chores[0],
        null,
        { id: "c2", name: "洗濯", points: 6 },
      ]),
      [STORAGE_KEYS.results]: JSON.stringify([
        null,
        {
          date: result.date,
          assignments: [result.assignments[0], { choreId: "c2" }],
        },
      ]),
    });
    expect(store.loadSettings().names).toEqual({ A: "はな", B: "パートナー" });
    expect(store.loadChores()).toEqual(chores);
    expect(store.loadTodayResult(sameDay)).toEqual(result);
  });
});

describe("保存先が使えないとき（FR-04）", () => {
  const fail = () => {
    throw new Error("SecurityError");
  };

  it.each([
    { label: "保存先がない", getBackend: () => null },
    { label: "取り出すと例外", getBackend: fail },
    {
      label: "読み書きで例外",
      getBackend: () => ({ getItem: fail, setItem: fail, removeItem: fail }),
    },
  ])("$label でも例外にならない", ({ getBackend }) => {
    const store = createStorage(getBackend);
    expect(store.isStorageAvailable()).toBe(false);
    expect(store.saveSettings(settings)).toBe(false);
    expect(store.saveChores(chores)).toBe(false);
    expect(store.saveTodayResult(result)).toBe(false);
    expect(store.loadChores()).toEqual([]);
    expect(store.loadTodayResult(sameDay)).toBeNull();
  });

  it("サーバー側（window なし）では保存できない扱いになる", () => {
    expect(storage.isStorageAvailable()).toBe(false);
    expect(storage.loadChores()).toEqual([]);
  });
});
