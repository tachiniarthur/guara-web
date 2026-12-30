import { MataCard } from "@/components/ui/mata-card";

import type { GoalsScreenData } from "../goals-screen";

/** Resumo das metas sobre a mata: quanto já tem, o planejado por mês e o que sobrou no mês. */
export function GoalsSummaryCard({ summary }: { summary: GoalsScreenData["summary"] }) {
  return (
    <MataCard className="gap-4">
      <div className="flex flex-col gap-1">
        <span className="text-14 text-[#C5D8CB]">Guardado nas metas</span>
        <span className="font-display text-34 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
          {summary.saved.formatted}
        </span>
      </div>
      <dl className="m-0 grid grid-cols-2 gap-2.5">
        <SummaryFact
          label="Planejado por mês"
          value={summary.plannedMonthlyLabel}
          note={summary.plannedMonthlyNote}
        />
        <SummaryFact
          label="Sobrou no mês"
          value={summary.monthBalance.formatted}
          note={summary.monthBalanceNote}
        />
      </dl>
    </MataCard>
  );
}

function SummaryFact({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-tile bg-canvas/55 px-3.5 py-3">
      <dt className="text-12 text-[#C5D8CB]">{label}</dt>
      <dd className="m-0 text-16 font-bold tabular-nums">{value}</dd>
      <dd className="m-0 text-12 text-[#C5D8CB]">{note}</dd>
    </div>
  );
}
