import { useState } from "react";

/** Classes recolhidas no accordion de posições (todas abertas ao entrar). */
export function useClosedGroups() {
  const [closedGroups, setClosedGroups] = useState<ReadonlySet<string>>(new Set());
  return {
    isClosed: (id: string) => closedGroups.has(id),
    toggle: (id: string) =>
      setClosedGroups((current) => {
        const next = new Set(current);
        if (!next.delete(id)) next.add(id);
        return next;
      }),
  };
}
