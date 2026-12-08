"use client";

import { useState, useSyncExternalStore } from "react";
import { StorageNotice } from "@/components/StorageNotice";
import {
  addChore,
  createChoreId,
  MAX_CHORES,
  removeChore,
  updateChore,
} from "@/lib/chores";
import { storage } from "@/lib/storage";
import type { Chore, Settings } from "@/lib/types";
import { ChoreCard } from "./ChoreCard";
import { ChoreForm } from "./ChoreForm";
import { NameForm } from "./NameForm";

const subscribe = () => () => {};

export function ChoresScreen() {
  // サーバーと初回描画では false。localStorage はブラウザ側でだけ読む
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return isClient ? <ChoresEditor /> : <p>読み込み中…</p>;
}

function ChoresEditor() {
  const [settings, setSettings] = useState(() => storage.loadSettings());
  const [chores, setChores] = useState(() => storage.loadChores());
  const [canSave, setCanSave] = useState(() => storage.isStorageAvailable());

  function updateSettings(next: Settings) {
    setSettings(next);
    const saved = storage.saveSettings(next);
    setCanSave(saved);
    return saved;
  }

  function updateChores(next: Chore[]) {
    setChores(next);
    setCanSave(storage.saveChores(next));
  }

  const isFull = chores.length >= MAX_CHORES;

  return (
    <>
      {!canSave && <StorageNotice />}

      <NameForm settings={settings} onSave={updateSettings} />

      <section className="card flex flex-col gap-4">
        <h2 className="subheading">
          <span aria-hidden="true">➕ </span>家事を追加
        </h2>
        <ChoreForm
          submitLabel="追加する"
          disabledReason={
            isFull
              ? `家事は${MAX_CHORES}件までです。追加するには、どれかを削除してください`
              : undefined
          }
          onSubmit={(name, points) =>
            updateChores(
              addChore(chores, { id: createChoreId(), name, points }),
            )
          }
        />
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="subheading">
          <span aria-hidden="true">📋 </span>登録した家事
          <span className="ml-2 text-base">
            {chores.length}／{MAX_CHORES}件
          </span>
        </h2>
        {chores.length === 0 ? (
          <p className="card text-center font-bold">
            <span aria-hidden="true">🧹 </span>まだ家事がありません
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {chores.map((chore) => (
              <ChoreCard
                key={chore.id}
                chore={chore}
                onUpdate={(next) => updateChores(updateChore(chores, next))}
                onDelete={() => updateChores(removeChore(chores, chore.id))}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
