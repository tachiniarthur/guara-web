import { cn } from "@/lib/utils";

import type { SpendingScreenData } from "../spending-screen";
import { UnusualBadge } from "./unusual-badge";

/** Os últimos lançamentos do mês. `isShort` usa o detalhe curto (celular). */
export function RecentTransactions({
  items,
  isShort = false,
}: {
  items: SpendingScreenData["recentTransactions"];
  isShort?: boolean;
}) {
  return (
    <ul className="m-0 list-none p-0">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3 border-b border-line py-3">
          <span className="flex min-w-0 grow flex-col leading-[1.35]">
            <span className="font-medium">{item.description}</span>
            <span className="text-12 text-caption">{isShort ? item.shortDetail : item.detail}</span>
            {item.isUnusual && (
              <span className="mt-1 flex">
                <UnusualBadge />
              </span>
            )}
          </span>
          <span
            className={cn(
              "font-bold whitespace-nowrap tabular-nums",
              transactionTone(item.direction, item.isUnusual),
            )}
          >
            {item.amount.formatted}
          </span>
        </li>
      ))}
    </ul>
  );
}

function transactionTone(direction: "debit" | "credit", isUnusual: boolean) {
  if (isUnusual) return "text-urucum";
  return direction === "credit" ? "text-arara" : "text-sand";
}
