export type Person = "A" | "B";

export type Settings = {
  names: { A: string; B: string };
};

export type ChorePoints = 1 | 2 | 3 | 4 | 5;

export type Chore = {
  id: string;
  name: string;
  points: ChorePoints;
};

export type Assignment = {
  choreId: string;
  /** 割り振り時点の名前（後で家事を編集しても結果は変わらない） */
  name: string;
  points: number;
  person: Person;
  done: boolean;
};

export type TodayResult = {
  /** "2026-12-07" 形式（端末のローカル日付） */
  date: string;
  assignments: Assignment[];
};
