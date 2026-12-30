"use client";

import { ErrorBlock } from "@/components/states/state-block";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { labelsOfMonth } from "@/lib/live-format";
import { useSession } from "@/lib/session";

import {
  useSpendingProjection,
  type ProjectedMonth,
  type SpendingProjection,
} from "../planned-expenses";
import { AddPlannedExpenseLink, PlannedExpensesLink } from "./planned-expenses-link";
import { ProjectionBars } from "./projection-bars";

/**
 * Gastos de um mês futuro (escolhido no seletor de mês): só a previsão dos gastos fixos, item a
 * item, já que o mês ainda não tem lançamentos, e os 12 meses seguintes para trocar de mês.
 */
export function ProjectionView({
  month,
  onSelect,
  onBackToCurrent,
}: {
  month: string;
  onSelect: (month: string) => void;
  onBackToCurrent: () => void;
}) {
  const { live } = useSession();
  const projection = useSpendingProjection({ enabled: live });
  if (projection.isLoadingError) return <ErrorBlock />;
  return (
    <div className="grid grid-cols-1 gap-4 @desk:grid-cols-12 @desk:gap-6">
      <MonthPanel
        monthName={labelsOfMonth(month).name}
        data={projection.data?.months.find((projected) => projected.month === month)}
      />
      <YearPanel
        month={month}
        projection={projection.data}
        onSelect={onSelect}
        onBackToCurrent={onBackToCurrent}
      />
    </div>
  );
}

function MonthPanel({
  monthName,
  data,
}: {
  monthName: string;
  /** `undefined` enquanto carrega. */
  data: ProjectedMonth | undefined;
}) {
  return (
    <Panel className="gap-5 p-4 @tab:p-5 @desk:col-span-7">
      <PanelHeader
        title={`Previsão de ${monthName}`}
        subtitle="Gastos fixos que já estão combinados para o mês"
      />
      {data ? (
        <MonthForecast data={data} />
      ) : (
        <p role="status" className="m-0 text-14 text-mist">
          Calculando a previsão…
        </p>
      )}
    </Panel>
  );
}

function MonthForecast({ data }: { data: ProjectedMonth }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <span className="text-14 text-mist">Total previsto</span>
        <strong className="font-display text-36 leading-none font-extrabold tabular-nums">
          {data.total.formatted}
        </strong>
      </div>
      <dl className="m-0 grid grid-cols-2 gap-3">
        <StatTile label="Assinaturas" value={data.subscriptions.formatted} />
        <StatTile label="Gastos futuros" value={data.planned.formatted} />
      </dl>
      {data.items.length === 0 ? (
        <p className="m-0 rounded-tile border border-dashed border-line-strong p-4 text-14 text-mist">
          Nenhum gasto fixo previsto para {data.labels.name}. Cadastre a parcela, o aluguel ou outro
          gasto que você já sabe que vem.
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {data.items.map((item) => (
            <ForecastItem key={`${item.kind}-${item.id}`} item={item} />
          ))}
        </ul>
      )}
      <Note icon="info">
        A previsão soma só os gastos fixos. Compras do dia a dia (mercado, delivery) entram quando o
        mês chegar e forem pagas.
      </Note>
    </>
  );
}

function ForecastItem({ item }: { item: ProjectedMonth["items"][number] }) {
  return (
    <li className="flex min-h-13 items-center gap-3 border-b border-line py-2 last:border-b-0">
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-field text-mist"
      >
        <Icon name={item.kind === "planned" ? "calendar" : "repeat"} size={18} />
      </span>
      <span className="flex min-w-0 grow flex-col">
        <span className="truncate text-15 font-medium">{item.name}</span>
        <span className="text-13 text-caption">{item.kindLabel}</span>
      </span>
      <span className="text-15 font-bold tabular-nums">{item.amount.formatted}</span>
    </li>
  );
}

function YearPanel({
  month,
  projection,
  onSelect,
  onBackToCurrent,
}: {
  month: string;
  projection: SpendingProjection | undefined;
  onSelect: (month: string) => void;
  onBackToCurrent: () => void;
}) {
  return (
    <Panel className="gap-4 p-4 @tab:p-5 @desk:col-span-5">
      <PanelHeader
        title="Próximos 12 meses"
        subtitle="Toque num mês para ver a previsão dele"
        action={<PlannedExpensesLink count={projection?.plannedCount ?? 0} />}
      />
      {projection && (
        <ProjectionBars months={projection.months} selectedMonth={month} onSelect={onSelect} />
      )}
      <div className="flex flex-wrap gap-2.5">
        <AddPlannedExpenseLink className="text-15" />
        <Button variant="ghost" size="md" className="text-15" onClick={onBackToCurrent}>
          <Icon name="arrow-down-left" size={18} />
          <span>Voltar ao mês atual</span>
        </Button>
      </div>
    </Panel>
  );
}
