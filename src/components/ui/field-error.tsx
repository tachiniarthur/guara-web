import type { ReactNode } from "react";

import { Icon } from "@/components/ui/icon";

/** Mensagem de erro de um campo (com ícone), ligada ao campo por `aria-describedby`. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-13 leading-[1.45] text-urucum"
    >
      <Icon name="alert-triangle" size={16} />
      <span>{children}</span>
    </span>
  );
}
