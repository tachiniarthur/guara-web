import { ErrorBlock, StateSwap, TileErrorBlock } from "@/components/states/state-block";
import { Icon } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

import type { TransactionDay, TransactionRow } from "../transactions-screen";

/** Etiqueta "Fora do padrão" (urucum). */
export function UnusualTag() {
  return (
    <Tag tone="urucum" status>
      <Icon name="alert-triangle" size={14} strokeWidth={2} />
      Fora do padrão
    </Tag>
  );
}

type DayListProps = {
  /** Mostra a categoria de cada lançamento (a página de uma categoria não repete). */
  withCategory?: boolean;
  /** Erro ao carregar: a lista do dia vira o aviso. */
  hasFailed?: boolean;
};

/** Dias em sequência (celular e tablet) ou em duas colunas (desktop). */
export function TransactionDays({
  days,
  hasColumns = false,
  withCategory,
  hasFailed,
}: DayListProps & { days: TransactionDay[]; hasColumns?: boolean }) {
  if (!hasColumns) {
    return days.map((day) => (
      <TransactionDayGroup
        key={day.date}
        day={day}
        withCategory={withCategory}
        hasFailed={hasFailed}
      />
    ));
  }
  const half = Math.ceil(days.length / 2);
  return (
    <div className="grid grid-cols-2 items-start gap-10">
      {[days.slice(0, half), days.slice(half)].map((column, index) => (
        <div key={index} className="flex min-w-0 flex-col gap-2">
          {column.map((day) => (
            <TransactionDayGroup
              key={day.date}
              day={day}
              withCategory={withCategory}
              hasFailed={hasFailed}
              className="gap-0"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/** A partir de quantos lançamentos o aviso grande cabe no lugar da lista do dia. */
const LARGE_ERROR_ROWS = 4;

/** Um dia da lista de lançamentos: título em caixa-alta com o total e as linhas. */
function TransactionDayGroup({
  day,
  withCategory = true,
  hasFailed,
  className = "gap-4 @tab:gap-3.5",
}: DayListProps & { day: TransactionDay; className?: string }) {
  const errorBlock = day.items.length >= LARGE_ERROR_ROWS ? <ErrorBlock /> : <TileErrorBlock />;
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      {/* No carregamento, o título do dia fica visível no celular (fora de card); no tablet e
          no desktop ele está dentro do card, que mostra só o círculo de carregamento. */}
      <DayTitle day={day} className="@tab:hidden" isOutsideSkeleton />
      <DayTitle day={day} className="hidden @tab:flex" />
      <StateSwap replacement={hasFailed && errorBlock}>
        <RowList>
          {day.items.map((item) => (
            <ListRow
              key={item.id}
              href={`/gastos/lancamentos/${item.id}`}
              title={item.description}
              meta={withCategory ? item.detail : item.shortDetail}
              extra={item.isUnusual ? <UnusualTag /> : undefined}
              value={item.amount.formatted}
              valueClassName={amountTone(item)}
            />
          ))}
        </RowList>
      </StateSwap>
    </div>
  );
}

function amountTone({ isUnusual, direction }: TransactionRow) {
  if (isUnusual) return "text-urucum";
  return direction === "credit" ? "text-folha" : "text-sand";
}

function DayTitle({
  day,
  isOutsideSkeleton,
  className,
}: {
  day: TransactionDay;
  isOutsideSkeleton?: boolean;
  className?: string;
}) {
  return (
    <div
      data-skeleton-skip={isOutsideSkeleton ? "" : undefined}
      className={cn("mt-3.5 flex items-baseline justify-between", className)}
    >
      <h3 className="m-0 text-12 font-bold tracking-[.08em] text-caption uppercase">{day.title}</h3>
      <span className="text-12 font-bold text-caption tabular-nums">{day.total.formatted}</span>
    </div>
  );
}
