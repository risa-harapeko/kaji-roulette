"use client";

import { useId, useState, type FormEvent } from "react";
import { PERSON_STYLES, PersonBadge } from "@/components/PersonBadge";
import { checkPersonName } from "@/lib/chores";
import { createStorage } from "@/lib/storage";
import type { Person, Settings } from "@/lib/types";

const PEOPLE: readonly Person[] = ["A", "B"];
const LABELS = { A: "あなたの名前", B: "パートナーの名前" } as const;
const EXAMPLES = { A: "例：はな", B: "例：けん" } as const;
// 保存先なしで読むと、初期値の名前になる
const DEFAULT_NAMES = createStorage(() => null).loadSettings().names;

export function NameForm({
  settings,
  onSave,
}: {
  settings: Settings;
  onSave: (next: Settings) => boolean;
}) {
  const id = useId();
  // 初期値のままの欄は空にして、入力例を見せる
  const [draft, setDraft] = useState(() => ({
    A: settings.names.A === DEFAULT_NAMES.A ? "" : settings.names.A,
    B: settings.names.B === DEFAULT_NAMES.B ? "" : settings.names.B,
  }));
  const [errors, setErrors] = useState<Partial<Record<Person, string>>>({});
  const [saved, setSaved] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    // 名前をまだ変えていない欄は、空のままなら初期値を使う
    const check = (person: Person) =>
      draft[person].trim() === "" &&
      settings.names[person] === DEFAULT_NAMES[person]
        ? ({ ok: true, value: DEFAULT_NAMES[person] } as const)
        : checkPersonName(draft[person]);
    const a = check("A");
    const b = check("B");
    setErrors({
      A: a.ok ? undefined : a.error,
      B: b.ok ? undefined : b.error,
    });
    if (!a.ok || !b.ok) {
      setSaved(false);
      return;
    }
    const names = { A: a.value, B: b.value };
    setDraft({
      A: draft.A.trim() === "" ? "" : names.A,
      B: draft.B.trim() === "" ? "" : names.B,
    });
    setSaved(onSave({ names }));
  }

  return (
    <form onSubmit={submit} noValidate className="card flex flex-col gap-4">
      <h2 className="subheading">
        <span aria-hidden="true">👫 </span>ふたりの名前
      </h2>

      {PEOPLE.map((person) => (
        <div key={person} className="flex flex-col gap-1">
          <label htmlFor={`${id}-${person}`}>
            <PersonBadge person={person} name={LABELS[person]} />
          </label>
          <input
            id={`${id}-${person}`}
            className="field"
            value={draft[person]}
            placeholder={EXAMPLES[person]}
            aria-invalid={errors[person] !== undefined}
            aria-describedby={
              errors[person] ? `${id}-${person}-error` : undefined
            }
            onChange={(e) => {
              setDraft({ ...draft, [person]: e.target.value });
              setSaved(false);
            }}
          />
          {errors[person] && (
            <p id={`${id}-${person}-error`} role="alert" className="error-text">
              <span aria-hidden="true">{PERSON_STYLES[person].mark} </span>
              {errors[person]}
            </p>
          )}
        </div>
      ))}

      <button type="submit" className="btn btn-primary">
        名前を保存
      </button>

      <div className="flex flex-wrap items-center gap-2">
        <PersonBadge person="A" name={settings.names.A} />
        <PersonBadge person="B" name={settings.names.B} />
        <p role="status" className="font-bold">
          {saved && "✅ 保存しました"}
        </p>
      </div>
    </form>
  );
}
