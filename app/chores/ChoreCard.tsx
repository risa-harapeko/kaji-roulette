"use client";

import { useLayoutEffect, useState } from "react";
import type { Chore } from "@/lib/types";
import { ChoreForm } from "./ChoreForm";

type Mode = "view" | "edit" | "confirm";

export function ChoreCard({
  chore,
  onUpdate,
  onDelete,
}: {
  chore: Chore;
  onUpdate: (next: Chore) => void;
  onDelete: () => void;
}) {
  const [mode, setMode] = useState<Mode>("view");

  // ページを離れても状態が残る（cacheComponents）ので、編集中・確認中は閉じる
  useLayoutEffect(() => () => setMode("view"), []);

  if (mode === "edit") {
    return (
      <li className="card bg-primary-soft">
        <ChoreForm
          initialName={chore.name}
          initialPoints={chore.points}
          submitLabel="保存"
          onSubmit={(name, points) => {
            onUpdate({ ...chore, name, points });
            setMode("view");
          }}
          onCancel={() => setMode("view")}
        />
      </li>
    );
  }

  return (
    <li className="card flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xl font-extrabold break-all">{chore.name}</p>
        <p className="border-ink bg-bg shrink-0 rounded-full border-[3px] px-3 py-1 text-sm font-extrabold">
          めんどう度 {chore.points}
        </p>
      </div>

      {mode === "confirm" ? (
        <div className="flex flex-col gap-3">
          <p role="alert" className="error-text">
            「{chore.name}」を削除しますか？
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              className="btn btn-danger flex-1"
              onClick={onDelete}
            >
              削除する
            </button>
            <button
              type="button"
              className="btn flex-1"
              onClick={() => setMode("view")}
            >
              やめる
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-3">
          <button
            type="button"
            className="btn flex-1"
            aria-label={`${chore.name}を編集`}
            onClick={() => setMode("edit")}
          >
            <span aria-hidden="true">✏️ </span>編集
          </button>
          <button
            type="button"
            className="btn flex-1"
            aria-label={`${chore.name}を削除`}
            onClick={() => setMode("confirm")}
          >
            <span aria-hidden="true">🗑️ </span>削除
          </button>
        </div>
      )}
    </li>
  );
}
