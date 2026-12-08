"use client";

import { useId, useState, type FormEvent } from "react";
import { checkChoreName, CHORE_POINTS, DEFAULT_POINTS } from "@/lib/chores";
import type { ChorePoints } from "@/lib/types";

/** 家事の追加と編集で使う入力欄 */
export function ChoreForm({
  initialName = "",
  initialPoints = DEFAULT_POINTS,
  submitLabel,
  disabledReason,
  onSubmit,
  onCancel,
}: {
  initialName?: string;
  initialPoints?: ChorePoints;
  submitLabel: string;
  disabledReason?: string;
  onSubmit: (name: string, points: ChorePoints) => void;
  onCancel?: () => void;
}) {
  const id = useId();
  const [name, setName] = useState(initialName);
  const [points, setPoints] = useState<ChorePoints>(initialPoints);
  const [error, setError] = useState<string>();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (disabledReason) return;
    const checked = checkChoreName(name);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    onSubmit(checked.value, points);
    setName(initialName);
    setPoints(initialPoints);
    setError(undefined);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-name`} className="font-extrabold">
          家事名
        </label>
        <input
          id={`${id}-name`}
          className="field"
          placeholder="例：お皿洗い"
          value={name}
          aria-invalid={error !== undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            setName(e.target.value);
            setError(undefined);
          }}
        />
        {error && (
          <p id={`${id}-error`} role="alert" className="error-text">
            {error}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="mb-1 font-extrabold">
          めんどう度（1：ラク 〜 5：大変）
        </legend>
        <div className="grid grid-cols-5 gap-2">
          {CHORE_POINTS.map((p) => (
            <label key={p} className="relative">
              <input
                type="radio"
                name={`${id}-points`}
                value={p}
                checked={points === p}
                onChange={() => setPoints(p)}
                className="peer absolute inset-0 cursor-pointer opacity-0"
              />
              <span className="border-ink peer-checked:bg-primary peer-focus-visible:outline-primary pointer-events-none relative flex h-14 flex-col items-center justify-center rounded-2xl border-[3px] text-xl font-black peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2">
                {p}
                {/* 色だけに頼らず、選択中は ✓ を出す */}
                {points === p && (
                  <span aria-hidden="true" className="text-xs leading-none">
                    ✓
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {disabledReason && <p className="error-text">{disabledReason}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          className="btn btn-primary flex-1"
          disabled={disabledReason !== undefined}
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            やめる
          </button>
        )}
      </div>
    </form>
  );
}
