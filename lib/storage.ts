/**
 * 保存・読み込み（要件 FR-04・FR-11、第7章）。
 * localStorage を呼ぶのはこのファイルだけにする。
 */
import type { Assignment, Chore, Settings, TodayResult } from "./types";

export type StorageBackend = Pick<
  Storage,
  "getItem" | "setItem" | "removeItem"
>;

const PREFIX = "kaji-roulette:";

export const STORAGE_KEYS = {
  settings: `${PREFIX}settings`,
  chores: `${PREFIX}chores`,
  /** TodayResult の配列。MVPは1件だけ（v2.0の履歴に備える） */
  results: `${PREFIX}results`,
} as const;

const CHECK_KEY = `${PREFIX}check`;

const DEFAULT_NAMES = { A: "わたし", B: "パートナー" } as const;

/** 端末のローカル日付を YYYY-MM-DD にする */
export function toLocalDate(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isPoints(value: unknown): boolean {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

function isChore(value: unknown): value is Chore {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isText(value.name) &&
    isPoints(value.points)
  );
}

function isAssignment(value: unknown): value is Assignment {
  return (
    isRecord(value) &&
    isText(value.choreId) &&
    isText(value.name) &&
    isPoints(value.points) &&
    (value.person === "A" || value.person === "B") &&
    typeof value.done === "boolean"
  );
}

export function createStorage(getBackend: () => StorageBackend | null) {
  function read(key: string): unknown {
    try {
      const raw = getBackend()?.getItem(key);
      return raw == null ? null : JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function write(key: string, value: unknown): boolean {
    try {
      const backend = getBackend();
      if (!backend) return false;
      backend.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  return {
    /** 試しに書き込んで、保存できるかを確かめる */
    isStorageAvailable(): boolean {
      try {
        const backend = getBackend();
        if (!backend) return false;
        backend.setItem(CHECK_KEY, "1");
        backend.removeItem(CHECK_KEY);
        return true;
      } catch {
        return false;
      }
    },

    loadSettings(): Settings {
      const data = read(STORAGE_KEYS.settings);
      const names = isRecord(data) && isRecord(data.names) ? data.names : {};
      return {
        names: {
          A: isText(names.A) ? names.A : DEFAULT_NAMES.A,
          B: isText(names.B) ? names.B : DEFAULT_NAMES.B,
        },
      };
    },

    saveSettings(settings: Settings): boolean {
      return write(STORAGE_KEYS.settings, settings);
    },

    loadChores(): Chore[] {
      const data = read(STORAGE_KEYS.chores);
      return Array.isArray(data) ? data.filter(isChore) : [];
    },

    saveChores(chores: Chore[]): boolean {
      return write(STORAGE_KEYS.chores, chores);
    },

    /** 今日の結果がなければ null（日付が変わった場合を含む） */
    loadTodayResult(now: Date = new Date()): TodayResult | null {
      const data = read(STORAGE_KEYS.results);
      if (!Array.isArray(data)) return null;

      const today = toLocalDate(now);
      const found: unknown = data.find(
        (r) => isRecord(r) && r.date === today,
      );
      if (!isRecord(found) || !Array.isArray(found.assignments)) return null;

      const assignments = found.assignments.filter(isAssignment);
      return assignments.length > 0 ? { date: today, assignments } : null;
    },

    saveTodayResult(result: TodayResult): boolean {
      return write(STORAGE_KEYS.results, [result]);
    },
  };
}

/** アプリで使う保存先。サーバー側では保存先なしになる */
export const storage = createStorage(() =>
  typeof window === "undefined" ? null : window.localStorage,
);
