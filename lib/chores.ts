/** 名前と家事の入力チェック、家事の追加・編集・削除（要件 FR-01〜03） */
import type { Chore, ChorePoints } from "./types";

export const MAX_CHORES = 30;
export const MAX_PERSON_NAME = 10;
export const MAX_CHORE_NAME = 20;
export const CHORE_POINTS: readonly ChorePoints[] = [1, 2, 3, 4, 5];
export const DEFAULT_POINTS: ChorePoints = 3;

export type NameCheck =
  | { ok: true; value: string }
  | { ok: false; error: string };

function checkName(raw: string, label: string, max: number): NameCheck {
  const value = raw.trim();
  // 絵文字も1文字と数える
  const length = [...value].length;
  if (length === 0) {
    return { ok: false, error: `${label}を入力してください` };
  }
  if (length > max) {
    return {
      ok: false,
      error: `${label}は${max}文字以内にしてください（今は${length}文字）`,
    };
  }
  return { ok: true, value };
}

export function checkPersonName(raw: string): NameCheck {
  return checkName(raw, "名前", MAX_PERSON_NAME);
}

export function checkChoreName(raw: string): NameCheck {
  return checkName(raw, "家事名", MAX_CHORE_NAME);
}

export function createChoreId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** 上限に達していれば、追加せずにそのまま返す */
export function addChore(chores: Chore[], chore: Chore): Chore[] {
  return chores.length >= MAX_CHORES ? chores : [...chores, chore];
}

export function updateChore(chores: Chore[], chore: Chore): Chore[] {
  return chores.map((c) => (c.id === chore.id ? chore : c));
}

export function removeChore(chores: Chore[], id: string): Chore[] {
  return chores.filter((c) => c.id !== id);
}
