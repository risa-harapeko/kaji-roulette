"use client";

import Link from "next/link";
import { useLayoutEffect, useState } from "react";

/** 今日すでに結果があるときの表示（FR-12） */
export function ExistingResult({
  redoable,
  onRedo,
}: {
  redoable: boolean;
  onRedo: () => void;
}) {
  const [confirming, setConfirming] = useState(false);

  useLayoutEffect(() => () => setConfirming(false), []);

  return (
    <div className="card flex flex-col gap-4 text-center">
      <p className="subheading">
        <span aria-hidden="true">🎉 </span>今日はもう回しました
      </p>
      <Link href="/today" className="btn btn-primary">
        今日の結果を見る
      </Link>

      {!redoable ? (
        <p className="font-bold">
          完了チェックが付いているので、今日はやり直せません
        </p>
      ) : confirming ? (
        <div className="flex flex-col gap-3">
          <p role="alert" className="error-text">
            やり直しますか？ 新しく回すと、今の結果は消えます
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              className="btn btn-danger flex-1"
              onClick={onRedo}
            >
              やり直す
            </button>
            <button
              type="button"
              className="btn flex-1"
              onClick={() => setConfirming(false)}
            >
              やめる
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn" onClick={() => setConfirming(true)}>
          ルーレットをやり直す
        </button>
      )}
    </div>
  );
}
