import { IconButton } from "@/components/ui/icon-button";
import { Panel } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

import type { SubscriptionCalendarMonth } from "../subscriptions-screen";

const SUBSCRIPTION_COLORS = [
  "#6DB3EC",
  "#F2C230",
  "#FF6A50",
  "#6CC08E",
  "#B79CED",
  "#E0935A",
  "#BDC6BE",
];
const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** O mês em grade, com as cobranças de cada dia. Sem nome do vizinho, a seta fica desligada. */
export function BillingMonthGrid({
  month,
  previousName,
  nextName,
  onPrevious,
  onNext,
  note,
}: {
  month: SubscriptionCalendarMonth;
  previousName?: string;
  nextName?: string;
  onPrevious: () => void;
  onNext: () => void;
  note: string;
}) {
  const dayByNumber = new Map(month.days.map((day) => [day.day, day]));
  return (
    <Panel className="gap-3.5 p-5 @tab:p-6">
      <div className="flex items-center gap-1">
        <IconButton
          icon="chevron-left"
          label={previousName ?? "Mês anterior"}
          variant="ghost"
          disabled={!previousName}
          onClick={onPrevious}
        />
        <strong className="grow text-center font-display text-20">{month.title}</strong>
        <IconButton
          icon="chevron-right"
          label={nextName ?? "Próximo mês"}
          variant="ghost"
          disabled={!nextName}
          onClick={onNext}
        />
      </div>
      <div role="grid" aria-label={month.title} className="grid grid-cols-7 gap-1 @tab:gap-2">
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="text-center text-12 font-bold text-caption">
            {weekday}
          </span>
        ))}
        {Array.from({ length: month.firstWeekday }, (_, index) => (
          <span key={`empty-${index}`} />
        ))}
        {Array.from({ length: month.dayCount }, (_, index) => (
          <DayCell key={index + 1} number={index + 1} day={dayByNumber.get(index + 1)} />
        ))}
      </div>
      <p className="m-0 text-12 leading-[1.55] text-caption">{note}</p>
    </Panel>
  );
}

function DayCell({
  number,
  day,
}: {
  number: number;
  day: SubscriptionCalendarMonth["days"][number] | undefined;
}) {
  return (
    <div
      aria-label={day?.description}
      className={cn(
        "flex min-h-12 flex-col gap-1.5 rounded-[0.875rem] border border-line p-2 @tab:min-h-23 @desk:min-h-30",
        day ? "bg-shade" : "bg-transparent",
      )}
    >
      <span
        className={cn("text-13", day ? "font-extrabold text-sand" : "font-medium text-caption")}
      >
        {number}
      </span>
      {day?.charges.map((charge) => (
        <span key={charge.subscriptionId} className="flex flex-col gap-0.5">
          <span className="flex items-center gap-1.5 text-12 font-bold">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full"
              style={{
                background: SUBSCRIPTION_COLORS[charge.position % SUBSCRIPTION_COLORS.length],
              }}
            />
            <span className="hidden truncate @tab:inline">{charge.name}</span>
          </span>
          <span className="hidden text-12 text-mist tabular-nums @tab:block">
            {charge.amount.formatted}
          </span>
        </span>
      ))}
    </div>
  );
}
