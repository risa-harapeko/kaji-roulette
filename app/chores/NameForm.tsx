"use client";

import { useId, useState, type FormEvent } from "react";
import { PERSON_STYLES, PersonBadge } from "@/components/PersonBadge";
import { checkPersonName } from "@/lib/chores";
import type { Person, Settings } from "@/lib/types";

const PEOPLE: readonly Person[] = ["A", "B"];

export function NameForm({
  settings,
  onSave,
}: {
  settings: Settings;
  onSave: (next: Settings) => boolean;
}) {
  const id = useId();
  const [draft, setDraft] = useState(settings.names);
  const [errors, setErrors] = useState<Partial<Record<Person, string>>>({});
  const [saved, setSaved] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const a = checkPersonName(draft.A);
    const b = checkPersonName(draft.B);
    setErrors({
      A: a.ok ? undefined : a.error,
      B: b.ok ? undefined : b.error,
    });
    if (!a.ok || !b.ok) {
      setSaved(false);
      return;
    }
    const names = { A: a.value, B: b.value };
    setDraft(names);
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
            <PersonBadge person={person} name={`${person}さんの名前`} />
          </label>
          <input
            id={`${id}-${person}`}
            className="field"
            value={draft[person]}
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
