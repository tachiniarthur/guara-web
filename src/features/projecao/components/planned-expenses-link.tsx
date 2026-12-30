import Link from "next/link";

import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { panelLinkClass } from "@/components/ui/panel";

/** "Gastos futuros (3)", no canto dos painéis da previsão. */
export function PlannedExpensesLink({ count }: { count: number }) {
  return (
    <Link href="/gastos/futuros" className={panelLinkClass}>
      {count > 0 ? `Gastos futuros (${count})` : "Gastos futuros"}
      <Icon name="chevron-right" size={16} />
    </Link>
  );
}

export function AddPlannedExpenseLink({ className }: { className?: string }) {
  return (
    <ButtonLink href="/gastos/futuros/novo" size="md" className={className}>
      <Icon name="plus" size={18} />
      <span>Adicionar gasto futuro</span>
    </ButtonLink>
  );
}
