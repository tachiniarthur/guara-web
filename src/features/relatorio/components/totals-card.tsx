import type { ScreenState } from "@/components/states/screen-state";
import { ErrorBlocks, NoDataBlock, StateSwap } from "@/components/states/state-block";
import { Panel } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

import type { ReportScreenData } from "../report-screen";
import type { ReportCardProps } from "./card-state";

/** Cores da divisão do gasto, da maior categoria para a menor; "Outros" fica neutro. */
const BREAKDOWN_COLORS = [
  "var(--guara-arara)",
  "var(--guara-urucum)",
  "var(--guara-tucano)",
  "var(--guara-folha)",
  "var(--guara-mist)",
];
const OTHER_COLOR = "var(--guara-caption)";

/** Entrou, saiu e sobrou, com a divisão do que saiu por categoria. */
export function TotalsCard({ report, state }: ReportCardProps) {
  const { income, spent, leftover } = report.totals;
  return (
    <Panel className="gap-4">
      <StateSwap replacement={getReplacement(state)} className="grow gap-4">
        <div className="grid grid-cols-2 items-start gap-4 @tab:grid-cols-3 @tab:items-stretch @desk:items-start">
          <Total label="Entrou" value={income.formatted} valueClassName="text-arara" />
          <Total label="Saiu" value={spent.formatted} valueClassName="text-sand" />
          <Total
            label={leftover.label}
            value={leftover.value}
            valueClassName={leftover.isNegative ? "text-urucum" : "text-folha"}
            note={leftover.note}
          />
        </div>
        <Breakdown items={report.breakdown} />
      </StateSwap>
    </Panel>
  );
}

function getReplacement(state: ScreenState | null) {
  if (state === "erro") return <ErrorBlocks mobile="big" tablet="compact" desktop="big" />;
  if (state !== "vazio") return null;
  return (
    <>
      <NoDataBlock className="@tab:hidden @desk:flex" />
      <NoDataBlock compact className="hidden @tab:flex @desk:hidden" />
    </>
  );
}

function Total({
  label,
  value,
  valueClassName,
  note,
}: {
  label: string;
  value: string;
  valueClassName: string;
  note?: string | null;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-13 text-mist">{label}</span>
      <span
        className={cn(
          "font-display text-22 leading-[1.15] font-extrabold tracking-[-0.01em] whitespace-nowrap tabular-nums @tab:text-28 @desk:text-30",
          valueClassName,
        )}
      >
        {value}
      </span>
      {note && <span className="text-13 text-caption @tab:hidden @desk:inline">{note}</span>}
    </div>
  );
}

function Breakdown({ items }: { items: ReportScreenData["breakdown"] }) {
  const colored = items.map((item, index) => ({
    ...item,
    color: item.isOther ? OTHER_COLOR : BREAKDOWN_COLORS[index % BREAKDOWN_COLORS.length],
  }));
  return (
    <>
      <div
        aria-hidden="true"
        className="flex h-3.5 origin-left animate-grow-x gap-[3px] overflow-hidden rounded-[0.4375rem]"
      >
        {colored.map((item) => (
          <div
            key={item.label}
            style={{ flexGrow: item.spent.cents ?? 0, background: item.color }}
          />
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-2 p-0 @tab:grid-cols-3">
        {colored.map((item) => (
          <li key={item.label} className="flex items-center gap-2 text-13">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-[3px]"
              style={{ background: item.color }}
            />
            <span className="grow text-mist">{item.label}</span>
            <strong className="tabular-nums">{item.share.formatted}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}
