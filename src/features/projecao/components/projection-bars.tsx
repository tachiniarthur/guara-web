import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { ProjectedMonth } from "../planned-expenses";

/**
 * Meses futuros em barras horizontais: o mês, a barra proporcional ao maior e o valor. Cada linha
 * abre o mês; o escolhido fica destacado.
 */
export function ProjectionBars({
  months,
  selectedMonth,
  onSelect,
}: {
  months: readonly ProjectedMonth[];
  selectedMonth?: string;
  onSelect: (month: string) => void;
}) {
  const largestCents = Math.max(1, ...months.map((month) => month.total.cents ?? 0));
  return (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {months.map((month) => (
        <li key={month.month}>
          <MonthBar
            month={month}
            percent={((month.total.cents ?? 0) / largestCents) * 100}
            isSelected={month.month === selectedMonth}
            onSelect={() => onSelect(month.month)}
          />
        </li>
      ))}
    </ul>
  );
}

function MonthBar({
  month,
  percent,
  isSelected,
  onSelect,
}: {
  month: ProjectedMonth;
  percent: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-current={isSelected ? "true" : undefined}
      aria-label={`${month.labels.long}: ${month.total.formatted} previstos. Ver o mês`}
      onClick={onSelect}
      className={cn(
        "flex min-h-11 w-full items-center gap-3 rounded-full border-none bg-transparent px-2 text-left text-sand hover:bg-shade focus-visible:bg-shade",
        isSelected && "bg-shade",
      )}
    >
      <span className={cn("w-16 shrink-0 text-14", isSelected ? "font-bold" : "text-mist")}>
        {month.labels.short}
      </span>
      <span className="relative h-2.5 grow overflow-hidden rounded-full bg-field">
        <span
          className={cn(
            "absolute inset-y-0 left-0 rounded-full",
            isSelected ? "bg-tucano" : "bg-[#E0935A]",
          )}
          style={{ width: barWidth(percent) }}
        />
      </span>
      <span className="w-28 shrink-0 text-right text-14 font-bold tabular-nums">
        {month.total.formatted}
      </span>
    </button>
  );
}
