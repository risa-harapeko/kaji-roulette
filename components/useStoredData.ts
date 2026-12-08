"use client";

import { useMemo, useSyncExternalStore } from "react";
import { storage } from "@/lib/storage";
import type { Chore, Settings, TodayResult } from "@/lib/types";

export type StoredData = {
  settings: Settings;
  chores: Chore[];
  today: TodayResult | null;
  canSave: boolean;
};

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** 同じページで保存したあとに呼んで、描き直す */
export function refreshStoredData() {
  listeners.forEach((listener) => listener());
}

// 文字列で返すと、内容が変わったときだけ描き直される
const getSnapshot = () =>
  JSON.stringify({
    settings: storage.loadSettings(),
    chores: storage.loadChores(),
    today: storage.loadTodayResult(),
    canSave: storage.isStorageAvailable(),
  } satisfies StoredData);

/**
 * 保存内容を読む。サーバーと初回描画では null。
 * ページに戻ってきたときも読み直される。
 */
export function useStoredData(): StoredData | null {
  const json = useSyncExternalStore(subscribe, getSnapshot, () => null);
  return useMemo(
    () => (json === null ? null : (JSON.parse(json) as StoredData)),
    [json],
  );
}
