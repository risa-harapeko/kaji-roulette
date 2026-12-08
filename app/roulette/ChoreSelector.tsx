import Link from "next/link";
import { MIN_SELECTED } from "@/lib/allocate";
import { selectionError, totalPoints } from "@/lib/roulette";
import type { Chore } from "@/lib/types";

/** 今日やる家事を選ぶ（FR-05） */
export function ChoreSelector({
  chores,
  selected,
  onChange,
  onSpin,
}: {
  chores: Chore[];
  selected: Chore[];
  onChange: (next: Chore[]) => void;
  onSpin: () => void;
}) {
  if (chores.length < MIN_SELECTED) {
    return (
      <div className="card flex flex-col items-center gap-4 text-center">
        <p className="font-bold">
          <span aria-hidden="true">🧹 </span>
          ルーレットを回すには、家事を{MIN_SELECTED}件以上登録してください
        </p>
        <Link href="/chores" className="btn btn-primary">
          家事を登録する
        </Link>
      </div>
    );
  }

  const ids = new Set(selected.map((c) => c.id));
  const error = selectionError(selected.length);

  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="subheading">今日やる家事を選ぶ</h2>
        <div className="flex gap-3">
          <button
            type="button"
            className="btn flex-1"
            onClick={() => onChange(chores)}
          >
            全て選ぶ
          </button>
          <button
            type="button"
            className="btn flex-1"
            onClick={() => onChange([])}
          >
            全て外す
          </button>
        </div>
        <ul className="flex flex-col gap-4">
          {chores.map((chore) => (
            <li key={chore.id}>
              <label className="card has-checked:bg-primary-soft flex min-h-16 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="accent-primary size-7 shrink-0"
                  checked={ids.has(chore.id)}
                  onChange={(e) =>
                    onChange(
                      chores.filter((c) =>
                        c.id === chore.id ? e.target.checked : ids.has(c.id),
                      ),
                    )
                  }
                />
                <span className="flex-1 text-lg font-extrabold break-all">
                  {chore.name}
                </span>
                <span className="shrink-0 text-sm font-extrabold">
                  めんどう度 {chore.points}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <div className="card sticky bottom-3 flex flex-col gap-2">
        <p className="text-center text-lg font-black" role="status">
          {selected.length}件・合計 {totalPoints(selected)} ポイント
        </p>
        {error && <p className="error-text text-center">{error}</p>}
        <button
          type="button"
          className="btn btn-primary text-xl"
          disabled={error !== null}
          onClick={onSpin}
        >
          <span aria-hidden="true">🎲 </span>ルーレットを回す
        </button>
      </div>
    </>
  );
}
