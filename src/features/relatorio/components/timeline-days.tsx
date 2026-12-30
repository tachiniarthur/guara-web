import { Icon } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Tag } from "@/components/ui/tag";
import { isUuid } from "@/lib/uuid";

import type { ReportTimelineDay } from "../report-screen";

type Entry = ReportTimelineDay["items"][number];

const TRANSACTIONS_HREF = "/gastos/lancamentos";

/** Dias da linha do tempo sobre um trilho, com o saldo no fim de cada dia. */
export function TimelineDays({ days }: { days: ReportTimelineDay[] }) {
  return (
    <ol className="m-0 ml-1.5 flex list-none flex-col border-l-2 border-line p-0 pl-5.5">
      {days.map((day) => (
        <li key={day.date} className="relative flex flex-col gap-0.5 pb-3.5">
          <div className="relative flex items-baseline justify-between gap-2">
            <span
              aria-hidden="true"
              className="absolute top-1 -left-[1.4375rem] size-3 rounded-full border-2 border-tucano bg-canvas"
            />
            <h3 className="m-0 text-13 font-extrabold tracking-[.06em] uppercase">{day.title}</h3>
            {day.closingBalance && (
              <span className="text-12 whitespace-nowrap text-caption">
                {"saldo no fim do dia "}
                <strong className="text-mist tabular-nums">{day.closingBalance.formatted}</strong>
              </span>
            )}
          </div>
          <RowList>
            {day.items.map((entry) => (
              <TimelineEntry key={entry.id} entry={entry} />
            ))}
          </RowList>
        </li>
      ))}
    </ol>
  );
}

function TimelineEntry({ entry }: { entry: Entry }) {
  // As linhas do protótipo não têm página própria: levam à lista.
  const href = isUuid(entry.id) ? `${TRANSACTIONS_HREF}/${entry.id}` : TRANSACTIONS_HREF;
  return (
    <ListRow
      href={href}
      title={entry.description}
      meta={entry.detail}
      extra={
        entry.isUnusual && (
          <Tag tone="urucum" status>
            <Icon name="alert-triangle" size={14} strokeWidth={2} />
            Fora do padrão
          </Tag>
        )
      }
      value={entry.amount.formatted}
      valueClassName={getAmountClass(entry)}
    />
  );
}

function getAmountClass({ isUnusual, direction }: Entry): string | undefined {
  if (isUnusual) return "text-urucum";
  return direction === "credit" ? "text-folha" : undefined;
}
