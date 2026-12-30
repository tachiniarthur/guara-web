import { StateSwap } from "@/components/states/state-block";
import { Icon, type IconName } from "@/components/ui/icon";
import { Panel } from "@/components/ui/panel";
import { TextParts } from "@/components/ui/text-parts";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { ReportComparison, ReportTrend } from "../report-screen";
import { getCardReplacement, type ReportCardProps } from "./card-state";

type SameDay = NonNullable<ReportComparison["sameDay"]>;
type SameDayTotal = SameDay["income"];

const TREND_ICON: Record<ReportTrend, IconName> = {
  up: "arrow-up",
  down: "arrow-down",
  same: "check",
  new: "info-lg",
};
/** Gastar mais é ruim; entrar mais é bom. */
const SPENT_TREND_CLASS: Record<ReportTrend, string> = {
  up: "text-urucum",
  down: "text-folha",
  same: "text-caption",
  new: "text-tucano",
};
const INCOME_TREND_CLASS: Record<ReportTrend, string> = {
  ...SPENT_TREND_CLASS,
  up: "text-folha",
  down: "text-urucum",
};

/** Variação por categoria e o acumulado até hoje contra o mesmo dia do mês passado. */
export function ComparisonCard({ report, state }: ReportCardProps) {
  const { title, categories, sameDay, conclusion } = report.comparison;
  return (
    <Panel className="gap-1.5">
      <h2 className="m-0 font-display text-20 leading-[1.25] font-bold tracking-[-0.01em]">
        {title}
      </h2>
      <StateSwap replacement={getCardReplacement(state)} className="grow gap-1.5">
        <ul className="m-0 list-none p-0">
          {categories.map((category) => (
            <li
              key={category.name}
              className="flex min-h-[3.3125rem] items-center gap-3 border-b border-line"
            >
              <span className="flex grow flex-col leading-[1.35]">
                <strong>{category.name}</strong>
                <span className="text-13 text-caption">{category.detail}</span>
              </span>
              <span
                className={cn(
                  "flex items-center gap-1 font-bold",
                  SPENT_TREND_CLASS[category.trend],
                )}
              >
                <Icon name={TREND_ICON[category.trend]} size={16} strokeWidth={2} />
                {category.changeLabel}
              </span>
            </li>
          ))}
        </ul>
        {(sameDay || conclusion.length > 0) && (
          <div className="mt-auto flex flex-col gap-3.5 rounded-tile bg-field p-4">
            {sameDay && <SameDayComparison sameDay={sameDay} />}
            <p className="m-0 text-13 leading-normal text-mist">
              <TextParts parts={conclusion} />
            </p>
          </div>
        )}
      </StateSwap>
    </Panel>
  );
}

function SameDayComparison({ sameDay }: { sameDay: SameDay }) {
  return (
    <>
      <span className="text-13 text-caption">{sameDay.caption}</span>
      <MonthPair
        label="Entradas"
        sameDay={sameDay}
        total={sameDay.income}
        color="var(--guara-arara)"
        changeClassName={INCOME_TREND_CLASS[sameDay.income.trend]}
      />
      <MonthPair
        label="Saídas"
        sameDay={sameDay}
        total={sameDay.spent}
        color="var(--guara-urucum)"
        changeClassName={SPENT_TREND_CLASS[sameDay.spent.trend]}
      />
    </>
  );
}

/** O mesmo total nos dois meses, em barras na mesma escala. */
function MonthPair({
  label,
  sameDay,
  total,
  color,
  changeClassName,
}: {
  label: string;
  sameDay: SameDay;
  total: SameDayTotal;
  color: string;
  changeClassName: string;
}) {
  const current = total.current.cents ?? 0;
  const previous = total.previous.cents ?? 0;
  const largest = Math.max(current, previous, 1);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-3 text-14">
        <strong>{label}</strong>
        <span className={cn("font-bold", changeClassName)}>{total.changeLabel}</span>
      </div>
      <div className="grid grid-cols-[4rem_minmax(0,1fr)_6rem] items-center gap-2.5 text-13 text-mist">
        <MonthBar
          month={sameDay.currentMonth}
          value={total.current.formatted}
          width={(current / largest) * 100}
          color={color}
          valueClassName="text-sand"
        />
        <MonthBar
          month={sameDay.previousMonth}
          value={total.previous.formatted}
          width={(previous / largest) * 100}
          color="var(--guara-caption)"
          valueClassName="text-mist"
        />
      </div>
    </div>
  );
}

function MonthBar({
  month,
  value,
  width,
  color,
  valueClassName,
}: {
  month: string;
  value: string;
  width: number;
  color: string;
  valueClassName: string;
}) {
  return (
    <>
      <span>{month}</span>
      <span className="h-2.5 overflow-hidden rounded-[0.3125rem] bg-line">
        <span
          className="block h-full origin-left animate-grow-x rounded-[0.3125rem]"
          style={{ width: barWidth(width), background: color }}
        />
      </span>
      <strong className={cn("text-right tabular-nums", valueClassName)}>{value}</strong>
    </>
  );
}
