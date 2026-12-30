import { Panel } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { cn } from "@/lib/utils";

import type { ReportTimeline } from "../report-screen";

type Total = { label: string; value: string; valueClassName?: string };

const toTotals = ({ start, income, spent, today }: ReportTimeline): Total[] => [
  start,
  { label: "Entrou", value: income.formatted, valueClassName: "text-folha" },
  { label: "Saiu", value: spent.formatted },
  { label: "Hoje", value: today.formatted, valueClassName: "text-tucano" },
];

/** Como o período começou, o que entrou e saiu, e o saldo de hoje, em blocos (celular e tablet). */
export function TimelineTotalTiles({ timeline }: { timeline: ReportTimeline }) {
  return (
    <div className="grid grid-cols-2 items-stretch gap-2.5 @tab:grid-cols-4">
      {toTotals(timeline).map(({ label, value, valueClassName }) => (
        <StatTile
          key={label}
          label={label}
          value={value}
          valueClassName={cn("text-16", valueClassName)}
        />
      ))}
    </div>
  );
}

/** Os mesmos totais em cards grandes (desktop). */
export function TimelineTotalCards({ timeline }: { timeline: ReportTimeline }) {
  return (
    <div className="grid grid-cols-4 items-stretch gap-5">
      {toTotals(timeline).map(({ label, value, valueClassName }) => (
        <Panel key={label} className="gap-1.5 p-5.5">
          <span className="text-14 text-mist">{label}</span>
          <span
            className={cn(
              "font-display text-26 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums",
              valueClassName,
            )}
          >
            {value}
          </span>
        </Panel>
      ))}
    </div>
  );
}
