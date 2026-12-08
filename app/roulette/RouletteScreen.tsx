"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { StorageNotice } from "@/components/StorageNotice";
import { useStoredData } from "@/components/useStoredData";
import { canRedo, createTodayResult } from "@/lib/roulette";
import { storage } from "@/lib/storage";
import type { Assignment, Chore } from "@/lib/types";
import { ChoreSelector } from "./ChoreSelector";
import { ExistingResult } from "./ExistingResult";
import { SpinStage } from "./SpinStage";

type Spun = { assignments: Assignment[]; saved: boolean };

export function RouletteScreen() {
  const router = useRouter();
  const data = useStoredData();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [redoing, setRedoing] = useState(false);
  const [spun, setSpun] = useState<Spun | null>(null);

  // ページを離れても状態が残る（cacheComponents）ので、回した後の表示は閉じる
  useLayoutEffect(
    () => () => {
      setSpun(null);
      setRedoing(false);
    },
    [],
  );

  if (!data) return <p>読み込み中…</p>;

  function spin(chores: Chore[]) {
    const current = storage.loadTodayResult();
    if (current && !canRedo(current)) {
      setRedoing(false);
      return;
    }
    // 先に保存してから見せる。途中で閉じても結果は残る
    const result = createTodayResult(chores);
    const saved = storage.saveTodayResult(result);
    setSpun({ assignments: result.assignments, saved });
    setRedoing(false);
    if (saved) router.push("/today");
  }

  function content(stored: NonNullable<typeof data>) {
    if (spun) {
      return (
        <SpinStage
          assignments={spun.assignments}
          names={stored.settings.names}
        />
      );
    }
    const { today, chores } = stored;
    if (today && !(redoing && canRedo(today))) {
      return (
        <ExistingResult
          redoable={canRedo(today)}
          onRedo={() => setRedoing(true)}
        />
      );
    }
    // 削除された家事は、選択から外れる
    const selected = chores.filter((c) => selectedIds.includes(c.id));
    return (
      <ChoreSelector
        chores={chores}
        selected={selected}
        onChange={(next) => setSelectedIds(next.map((c) => c.id))}
        onSpin={() => spin(selected)}
      />
    );
  }

  const saveFailed = !data.canSave || spun?.saved === false;

  return (
    <>
      {saveFailed && <StorageNotice />}
      {content(data)}
    </>
  );
}
