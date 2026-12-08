import type { Person } from "@/lib/types";

/** 色だけに頼らず、記号と名前で区別する */
export const PERSON_STYLES = {
  A: {
    mark: "★",
    badge: "border-person-a bg-person-a-soft text-person-a",
  },
  B: {
    mark: "●",
    badge: "border-person-b bg-person-b-soft text-person-b",
  },
} as const;

export function PersonBadge({
  person,
  name,
}: {
  person: Person;
  name: string;
}) {
  const style = PERSON_STYLES[person];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border-[3px] px-3 py-1 font-extrabold break-all ${style.badge}`}
    >
      <span aria-hidden="true">{style.mark}</span>
      {name}
    </span>
  );
}
