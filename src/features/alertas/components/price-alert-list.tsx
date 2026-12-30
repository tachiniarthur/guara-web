import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import { inlineLinkClass } from "@/components/ui/text-link";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { PriceAlertRow } from "../alerts-screen";

type AlertDirection = PriceAlertRow["direction"];

const directions = {
  sell: { label: "VENDA", tone: "urucum", icon: "arrow-up", fill: "bg-urucum" },
  buy: { label: "COMPRA", tone: "folha", icon: "arrow-down", fill: "bg-folha" },
} as const;

/** Etiqueta "↑ VENDA" (urucum) ou "↓ COMPRA" (folha). */
function DirectionTag({ direction }: { direction: AlertDirection }) {
  const { label, tone, icon } = directions[direction];
  return (
    <Tag tone={tone}>
      <Icon name={icon} size={14} strokeWidth={2} />
      {label}
    </Tag>
  );
}

/** A mesma etiqueta sem seta (cabeçalho do detalhe do alerta). */
export function DirectionStatusTag({ direction }: { direction: AlertDirection }) {
  const { label, tone } = directions[direction];
  return (
    <Tag tone={tone} status>
      {label}
    </Tag>
  );
}

/** Alertas de preço com a distância até o alvo. */
export function PriceAlertList({
  items,
  columns = 1,
}: {
  items: PriceAlertRow[];
  columns?: 1 | 3;
}) {
  const hasColumns = columns === 3;
  return (
    <ul
      className={cn("m-0 grid list-none gap-x-7 p-0", hasColumns ? "grid-cols-3" : "grid-cols-1")}
    >
      {items.map((item) => (
        <li key={item.id} className="flex flex-col gap-2 border-b border-line py-3.5">
          <div className="flex items-center gap-2">
            <span className="grow font-bold">
              <Link href={`/alertas/precos/${item.id}`} className={inlineLinkClass}>
                {item.symbol}
              </Link>
            </span>
            <DirectionTag direction={item.direction} />
          </div>
          <span
            className={cn(
              "text-14 text-mist tabular-nums",
              hasColumns && "block min-h-[2.625rem] leading-normal",
            )}
          >
            {item.condition}
          </span>
          <div aria-hidden="true" className="h-1.5 rounded-[3px] bg-line">
            <div
              className={cn(
                "h-1.5 origin-left animate-grow-x rounded-[3px]",
                directions[item.direction].fill,
              )}
              style={{ width: barWidth(item.progressPct) }}
            />
          </div>
          <span className="text-12 text-caption">{item.distanceLabel}</span>
        </li>
      ))}
    </ul>
  );
}
