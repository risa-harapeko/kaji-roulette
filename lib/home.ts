/** ホームに出す今日の状況（要件 第4章） */
import { MIN_SELECTED } from "./allocate";

/**
 * result: 今日の結果がある／ready: 回せる／setup: 家事の登録が足りない
 */
export type HomeStatus = "result" | "ready" | "setup";

export function homeStatus(choreCount: number, hasResult: boolean): HomeStatus {
  if (hasResult) return "result";
  return choreCount >= MIN_SELECTED ? "ready" : "setup";
}
