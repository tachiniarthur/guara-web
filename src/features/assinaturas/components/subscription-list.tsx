"use client";

import Link from "next/link";

import { Tag } from "@/components/ui/tag";
import { inlineLinkClass } from "@/components/ui/text-link";
import { cn } from "@/lib/utils";

import { useIgnoreSubscription, type SubscriptionItem } from "../subscriptions-screen";

/** Lista de assinaturas ativas. No celular, "Não é assinatura?" desce para baixo do nome. */
export function SubscriptionList({
  items,
  isCompact = false,
}: {
  items: SubscriptionItem[];
  isCompact?: boolean;
}) {
  return (
    <ul className="m-0 list-none p-0">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3.5 border-b border-line py-3.5">
          <span
            aria-hidden="true"
            className="flex size-[2.625rem] shrink-0 items-center justify-center rounded-[0.625rem] border border-line bg-canvas font-display text-17 font-bold"
          >
            {item.name.charAt(0)}
          </span>
          <span className="flex min-w-0 grow flex-col leading-[1.35]">
            <span className="font-bold">
              <Link href={`/assinaturas/${item.id}`} className={inlineLinkClass}>
                {item.name}
              </Link>
            </span>
            <span className="text-13 text-caption">{item.detail}</span>
            <span className="text-13 text-mist">{item.nextChargeLabel}</span>
            {item.priceIncreaseLabel && (
              <span className="mt-1.5 flex">
                <Tag tone="tucano">{item.priceIncreaseLabel}</Tag>
              </span>
            )}
            {isCompact && <NotSubscriptionButton id={item.id} className="h-8 self-start p-0" />}
          </span>
          <span className="flex flex-col items-end gap-0.5">
            <strong className="text-16 whitespace-nowrap tabular-nums">
              {item.amount.formatted}
            </strong>
            <span className="text-12 text-caption">{item.periodLabel}</span>
            {!isCompact && <NotSubscriptionButton id={item.id} className="h-9 px-2.5" />}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** "Não é assinatura?": tira da lista e atualiza as telas que mostram assinaturas. */
function NotSubscriptionButton({ id, className }: { id: string; className: string }) {
  const ignore = useIgnoreSubscription(id);
  return (
    <button
      type="button"
      disabled={ignore.isPending}
      onClick={() => ignore.mutate()}
      className={cn(
        "border-none bg-transparent text-13 whitespace-nowrap text-mist underline underline-offset-3",
        className,
      )}
    >
      {ignoreLabel(ignore)}
    </button>
  );
}

function ignoreLabel({ isPending, isError }: { isPending: boolean; isError: boolean }): string {
  if (isPending) return "Tirando…";
  return isError ? "Não deu. Tentar de novo?" : "Não é assinatura?";
}
