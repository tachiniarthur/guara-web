import Link from "next/link";

import { FilterEmptyBlock, StateSwap } from "@/components/states/state-block";
import { Icon } from "@/components/ui/icon";
import { Panel, panelLinkClass } from "@/components/ui/panel";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

import type { ReportMovement } from "../report-screen";
import { CardSubtitle, getCardReplacement, type ReportCardProps } from "./card-state";

/** Os movimentos que mais mexeram no saldo, do mais recente ao mais antigo. */
export function MovementsCard({ report, state }: ReportCardProps) {
  const { items, linkLabel } = report.movements;
  // A busca sem resultado só existe nos estados do protótipo.
  const replacement =
    state === "vazio-filtro" ? (
      <FilterEmptyBlock>Nenhum movimento do Itaú na categoria Lazer em setembro.</FilterEmptyBlock>
    ) : (
      getCardReplacement(state)
    );
  return (
    <Panel className="gap-1.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 font-display text-20 leading-[1.25] font-bold tracking-[-0.01em]">
            Linha do tempo
          </h2>
          <p className="m-0 text-13 text-caption">
            <CardSubtitle state={state}>
              Os movimentos que mais mexeram no{" "}
              <span className="hidden @tab:inline @desk:hidden">seu </span>saldo
            </CardSubtitle>
          </p>
        </div>
        {!replacement && (
          <Link href="/relatorio/linha-do-tempo" className={panelLinkClass}>
            <span className="@tab:hidden @desk:inline">Todos</span>
            <span className="hidden @tab:inline @desk:hidden">{linkLabel}</span>
            <Icon name="chevron-right" size={16} />
          </Link>
        )}
      </div>
      <StateSwap replacement={replacement} className="grow">
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute top-4 bottom-4 left-[4.1875rem] w-0.5 bg-line @tab:left-[4.8125rem] @desk:left-[4.6875rem]"
          />
          <ol className="relative m-0 list-none p-0">
            {items.map((item) => (
              <Movement key={item.id} movement={item} />
            ))}
          </ol>
        </div>
      </StateSwap>
    </Panel>
  );
}

type Tone = "unusual" | "income" | "expense";

const DOT_CLASS: Record<Tone, string> = {
  unusual: "border-urucum",
  income: "border-arara",
  expense: "border-line-strong",
};
const AMOUNT_CLASS: Record<Tone, string> = {
  unusual: "text-urucum",
  income: "text-arara",
  expense: "text-sand",
};

function getTone({ isUnusual, direction }: ReportMovement): Tone {
  if (isUnusual) return "unusual";
  return direction === "credit" ? "income" : "expense";
}

function Movement({ movement }: { movement: ReportMovement }) {
  const tone = getTone(movement);
  return (
    <li className="grid grid-cols-[3rem_1.25rem_minmax(0,1fr)_auto] items-start gap-2.5 py-2.5 @tab:grid-cols-[3.5rem_1.25rem_minmax(0,1fr)_auto] @tab:gap-3 @desk:gap-2.5">
      <span className="pt-0.5 text-13 text-caption tabular-nums">{movement.dateLabel}</span>
      <span
        aria-hidden="true"
        className={cn("mx-1 my-[0.3125rem] size-3 rounded-full border-2 bg-card", DOT_CLASS[tone])}
      />
      <span className="flex min-w-0 flex-col leading-[1.35]">
        <span className="flex items-center font-bold">
          {movement.description}
          {movement.isUnusual && (
            <UnusualTag className="ml-2 hidden @tab:inline-flex @desk:hidden" />
          )}
        </span>
        <span className="text-13 text-caption">{movement.detail}</span>
        {movement.isUnusual && (
          <span className="mt-1 flex @tab:hidden @desk:flex">
            <UnusualTag />
          </span>
        )}
      </span>
      <span className={cn("font-bold whitespace-nowrap tabular-nums", AMOUNT_CLASS[tone])}>
        {movement.amount.formatted}
      </span>
    </li>
  );
}

function UnusualTag({ className }: { className?: string }) {
  return (
    <Tag tone="urucum" className={className}>
      <Icon name="eye" size={14} strokeWidth={2} />
      Fora do padrão
    </Tag>
  );
}
