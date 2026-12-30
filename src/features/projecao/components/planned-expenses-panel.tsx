"use client";

import { useState } from "react";

import { ErrorBlock } from "@/components/states/state-block";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Presence } from "@/components/ui/presence";
import { useSession } from "@/lib/session";

import { usePlannedExpenses, type PlannedExpenseItem } from "../planned-expenses";
import { DeletePlannedExpenseDialog } from "./delete-planned-expense-dialog";
import { EditPlannedExpenseDialog } from "./edit-planned-expense-dialog";

type OpenDialog = { action: "edit" | "delete"; expense: PlannedExpenseItem };

/** Os gastos futuros cadastrados ou aceitos, com editar e apagar. */
export function PlannedExpensesPanel() {
  const { live } = useSession();
  const planned = usePlannedExpenses({ enabled: live });
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const closeDialog = () => setDialog(null);

  return (
    <>
      <Panel className="gap-3 p-4 @tab:p-5">
        <PanelHeader title="Cadastrados" subtitle={planned.data?.summary ?? undefined} />
        {!live || planned.isLoadingError ? (
          <ErrorBlock />
        ) : (
          <PlannedExpenseList
            items={planned.data?.items}
            onEdit={(expense) => setDialog({ action: "edit", expense })}
            onDelete={(expense) => setDialog({ action: "delete", expense })}
          />
        )}
      </Panel>
      {/* Fora do painel: a animação de entrada dele prenderia o diálogo. */}
      <Presence show={dialog !== null}>
        {dialog?.action === "edit" && (
          <EditPlannedExpenseDialog expense={dialog.expense} onClose={closeDialog} />
        )}
        {dialog?.action === "delete" && (
          <DeletePlannedExpenseDialog expense={dialog.expense} onClose={closeDialog} />
        )}
      </Presence>
    </>
  );
}

function PlannedExpenseList({
  items,
  onEdit,
  onDelete,
}: {
  /** `undefined` enquanto carrega. */
  items: PlannedExpenseItem[] | undefined;
  onEdit: (expense: PlannedExpenseItem) => void;
  onDelete: (expense: PlannedExpenseItem) => void;
}) {
  if (!items) {
    return (
      <p role="status" className="m-0 text-14 text-mist">
        Carregando…
      </p>
    );
  }
  if (items.length === 0) {
    return (
      <p className="m-0 rounded-tile border border-dashed border-line-strong p-4 text-14 text-mist">
        Nenhum gasto futuro ainda. Cadastre a parcela do carro, o aluguel ou outra conta que você já
        sabe que vai pagar.
      </p>
    );
  }
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {items.map((expense) => (
        <li
          key={expense.id}
          className="flex min-h-15 items-center gap-3 border-b border-line py-2 last:border-b-0"
        >
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-field text-mist"
          >
            <Icon name={expense.isDetected ? "repeat" : "calendar"} size={18} />
          </span>
          <span className="flex min-w-0 grow flex-col">
            <span className="truncate text-15 font-medium">{expense.name}</span>
            <span className="text-13 text-caption">{expense.periodLabel}</span>
          </span>
          <span className="text-15 font-bold whitespace-nowrap tabular-nums">
            {expense.amount.formatted}
            <span className="text-13 font-normal text-mist">/mês</span>
          </span>
          <IconButton
            icon="pencil"
            label={`Editar ${expense.name}`}
            variant="ghost"
            onClick={() => onEdit(expense)}
          />
          <IconButton
            icon="trash"
            label={`Apagar ${expense.name}`}
            variant="ghost"
            onClick={() => onDelete(expense)}
          />
        </li>
      ))}
    </ul>
  );
}
