import { PersonBadge } from "@/components/PersonBadge";
import type { Assignment, Settings } from "@/lib/types";

/** 回した後の表示。演出は次の段階で足す（FR-06） */
export function SpinStage({
  assignments,
  names,
}: {
  assignments: Assignment[];
  names: Settings["names"];
}) {
  return (
    <ul className="flex flex-col gap-3">
      {assignments.map((a) => (
        <li key={a.choreId} className="card flex items-center gap-3">
          <span className="flex-1 text-lg font-extrabold break-all">
            {a.name}
          </span>
          <PersonBadge person={a.person} name={names[a.person]} />
        </li>
      ))}
    </ul>
  );
}
