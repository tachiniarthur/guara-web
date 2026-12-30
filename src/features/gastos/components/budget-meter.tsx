import Link from "next/link";

import { inlineLinkClass } from "@/components/ui/text-link";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { BudgetMark, BudgetProgress } from "../budgets-screen";

type BudgetStatus = BudgetProgress["status"];

/** Cor da barra de um teto pela situação que a API manda. */
export const budgetFill: Record<BudgetStatus, string> = {
  ok: "bg-arara",
  attention: "bg-tucano",
  exceeded: "bg-urucum",
};

const statusText: Record<BudgetStatus, string> = {
  ok: "font-medium text-caption",
  attention: "font-bold text-tucano",
  exceeded: "font-bold text-urucum",
};

/** Posição do limite na barra. */
const LIMIT_PERCENT = 100;

/** Avisos antes do limite (o último marco é o próprio teto). */
export const warningMarks = (marks: BudgetMark[]) =>
  marks.filter((mark) => mark.percent < LIMIT_PERCENT);

/** Trilho do teto com os marcos de aviso (✓ quando já disparados). */
export function BudgetBar({
  usedPct,
  status,
  marks,
  size = "sm",
}: {
  usedPct: number;
  status: BudgetStatus;
  marks: Pick<BudgetMark, "percent" | "label" | "isReached">[];
  /** "lg": trilho de 16px e rótulos de 15px (prévia do formulário no desktop). */
  size?: "sm" | "lg";
}) {
  const isLarge = size === "lg";
  return (
    <div className={cn("relative", isLarge ? "h-11.5" : "h-8.5")}>
      <div
        className={cn(
          "absolute inset-x-0 top-0 bg-line",
          isLarge ? "h-4 rounded-lg" : "h-2.5 rounded-[0.3125rem]",
        )}
      />
      <div
        className={cn(
          "absolute top-0 left-0 h-2.5 origin-left animate-grow-x rounded-[0.3125rem]",
          budgetFill[status],
        )}
        style={{ width: barWidth(usedPct) }}
      />
      {marks.map((mark) => (
        <span key={mark.percent}>
          <span
            aria-hidden="true"
            className={cn(
              "absolute w-0.5 rounded-[1px]",
              isLarge ? "-top-1 h-6" : "-top-[3px] h-4",
              mark.isReached ? "bg-sand" : "bg-line-strong",
            )}
            style={{ left: `calc(${barWidth(mark.percent)} - 1px)` }}
          />
          <span
            className={cn(
              "absolute whitespace-nowrap tabular-nums",
              isLarge ? "top-6 text-15" : "top-4 text-12",
              mark.percent >= LIMIT_PERCENT ? "-translate-x-full" : "-translate-x-1/2",
              mark.isReached ? "text-mist" : "text-caption",
            )}
            style={{ left: barWidth(mark.percent) }}
          >
            {mark.isReached ? `✓ ${mark.label}` : mark.label}
          </span>
        </span>
      ))}
    </div>
  );
}

/** Teto de uma categoria: gasto × teto, trilho com marcos e a situação no mês. */
export function BudgetMeter({ budget }: { budget: BudgetProgress }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-15 font-bold">
          <Link href={`/alertas/tetos/${budget.id}`} className={inlineLinkClass}>
            {budget.categoryName}
          </Link>
        </span>
        <span className="text-14 text-mist tabular-nums">
          <strong className="text-sand">{budget.spent.formatted}</strong>
          {` de ${budget.limit.formatted}`}
        </span>
      </div>
      <BudgetBar usedPct={budget.usedPct} status={budget.status} marks={budget.marks} />
      <span className={cn("inline-flex items-center gap-1.5 text-12", statusText[budget.status])}>
        {budget.statusLabel}
      </span>
    </div>
  );
}
