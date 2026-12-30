import { cn } from "@/lib/utils";

import type { SubscriptionsScreenData } from "../subscriptions-screen";

/** Enquanto carrega, o calendário vazio guarda o lugar. */
const EMPTY_DAY_COUNT = 31;

/** Mês em grade de 7 colunas com os dias de cobrança destacados. */
export function BillingCalendar({ calendar }: { calendar?: SubscriptionsScreenData["calendar"] }) {
  const descriptionByDay = new Map(
    calendar?.days.map(({ day, description }) => [day, description]),
  );
  const days = Array.from({ length: calendar?.dayCount ?? EMPTY_DAY_COUNT }, (_, i) => i + 1);
  return (
    <div className="grid grid-cols-7 gap-1">
      {days.map((day) => {
        const description = descriptionByDay.get(day);
        return (
          <span
            key={day}
            aria-hidden={description ? undefined : true}
            aria-label={description}
            className={cn(
              "flex h-7.5 items-center justify-center rounded-lg text-12",
              description ? "bg-sand font-bold text-canvas" : "text-caption",
            )}
          >
            {day}
          </span>
        );
      })}
    </div>
  );
}
