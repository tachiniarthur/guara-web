import { cn } from "@/lib/utils";

import type { HomeTransaction } from "../home-screen";

/** Lançamentos com inicial em círculo; compras fora do padrão em urucum, entradas em verde. */
export function RecentTransactions({ items }: { items: HomeTransaction[] }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex min-h-[3.0625rem] items-center gap-3 border-b border-line"
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full border-2 font-display text-14 font-extrabold",
              item.isUnusual
                ? "border-urucum bg-urucum-bg"
                : item.direction === "credit"
                  ? "border-folha bg-shade"
                  : "border-line-strong bg-shade",
            )}
          >
            {item.description.charAt(0)}
          </span>
          <span className="flex min-w-0 grow flex-col leading-[1.3]">
            <span className="text-15 font-semibold">{item.description}</span>
            <span
              className={item.isUnusual ? "text-12 font-bold text-urucum" : "text-12 text-caption"}
            >
              {item.detail}
            </span>
          </span>
          <strong
            className={cn(
              "text-15 tabular-nums",
              item.isUnusual
                ? "text-urucum"
                : item.direction === "credit"
                  ? "text-folha"
                  : "text-sand",
            )}
          >
            {item.amount.formatted}
          </strong>
        </li>
      ))}
    </ul>
  );
}
