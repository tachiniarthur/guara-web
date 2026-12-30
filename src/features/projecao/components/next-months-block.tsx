"use client";

import { ErrorBlock } from "@/components/states/state-block";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useSession } from "@/lib/session";

import { useSpendingProjection, type ProjectedMonth } from "../planned-expenses";
import { AddPlannedExpenseLink, PlannedExpensesLink } from "./planned-expenses-link";
import { ProjectionBars } from "./projection-bars";

/** Meses que o bloco mostra (o seletor de mês vai até 12). */
const BLOCK_MONTHS = 6;

/**
 * Bloco "Próximos meses" de Gastos: os gastos fixos previstos (assinaturas e gastos futuros) dos
 * 6 meses depois do atual. Tocar num mês abre a previsão dele.
 */
export function NextMonthsBlock({ onSelect }: { onSelect: (month: string) => void }) {
  const { live } = useSession();
  const projection = useSpendingProjection({ enabled: live });
  const months = projection.data?.months.slice(0, BLOCK_MONTHS);
  return (
    <Panel id="g-proximos" className="gap-4 p-4 @tab:p-5">
      <PanelHeader
        title="Próximos meses"
        subtitle="Gastos fixos previstos: assinaturas e gastos futuros"
        action={<PlannedExpensesLink count={projection.data?.plannedCount ?? 0} />}
      />
      {projection.isLoadingError ? (
        <ErrorBlock />
      ) : (
        // Pela largura do bloco (a pessoa pode mudar): estreito empilha; largo, barras ao lado do texto.
        <div className="@container flex grow flex-col">
          <div className="grid grow grid-cols-1 gap-4 @min-[760px]:grid-cols-[minmax(0,1fr)_18rem] @min-[760px]:gap-8">
            {months ? (
              <ProjectionBars months={months} onSelect={onSelect} />
            ) : (
              <p role="status" className="m-0 text-14 text-mist">
                Calculando a previsão…
              </p>
            )}
            <div className="flex flex-col justify-between gap-4">
              {months?.[0] && <NextMonthSummary month={months[0]} />}
              <AddPlannedExpenseLink className="self-start text-15" />
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}

function NextMonthSummary({ month }: { month: ProjectedMonth }) {
  return (
    <p className="m-0 text-13 leading-normal text-mist @min-[760px]:text-14">
      Em {month.labels.name} já estão previstos{" "}
      <strong className="text-sand">{month.total.formatted}</strong> em gastos fixos (assinaturas e
      gastos futuros). O mês atual mostra só o que já foi gasto.
    </p>
  );
}
