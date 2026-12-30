"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";

import { Collapse } from "@/components/ui/collapse";
import { Icon } from "@/components/ui/icon";
import { RiskBadge } from "@/components/ui/risk-badge";
import { EMPTY_VALUE } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { PositionItem, PositionsOverview } from "../investments-screen";
import { positionHref } from "../position-href";
import { useClosedGroups } from "../use-closed-groups";
import { ClassBanner } from "./class-banner";
import { OriginInfo, ReturnChange } from "./position-parts";

/** As maiores posições por classe em cards (tablet: 2 colunas; mobile: 1). */
export function PositionCards({
  positions: { classes, others },
  total,
  columns,
}: {
  positions: PositionsOverview;
  total: string;
  columns: 1 | 2;
}) {
  const { isClosed, toggle } = useClosedGroups();
  const listId = useId();
  return (
    <>
      <div className="flex flex-col gap-3">
        {classes.map((group) => {
          const isExpanded = !isClosed(group.assetClass);
          const controls = `${listId}-${group.assetClass}`;
          return (
            <div key={group.assetClass} className="flex flex-col">
              <ClassBanner
                label={group.label}
                total={{ amount: group.total.formatted, share: group.share.formatted }}
                isExpanded={isExpanded}
                onToggle={() => toggle(group.assetClass)}
                controls={controls}
              />
              <Collapse open={isExpanded} className="pt-2">
                <div
                  id={controls}
                  className={cn(
                    "grid items-start gap-2",
                    columns === 2 ? "grid-cols-2" : "grid-cols-1",
                  )}
                >
                  {group.positions.map((position) => (
                    <PositionCard key={position.id} position={position} />
                  ))}
                </div>
              </Collapse>
            </div>
          );
        })}
      </div>
      {others && (
        <div className="flex items-center justify-between gap-2 border-t border-line px-0.5 py-3 text-14 text-mist">
          <span>{others.label}</span>
          <span className="whitespace-nowrap tabular-nums">
            <strong className="text-sand">{others.total.formatted}</strong> ·{" "}
            {others.share.formatted}
          </span>
        </div>
      )}
      <div className="flex items-baseline justify-between gap-2 border-t border-line-strong px-0.5 pt-3">
        <span className="font-display text-17 font-bold">Total da carteira</span>
        <span className="font-display text-20 font-extrabold whitespace-nowrap tabular-nums">
          {total}
        </span>
      </div>
      <p className="m-0 text-13 leading-normal text-mist">
        Toque numa posição para ver classe, instrumento, risco, quantidade e preço médio. O risco é
        o padrão do tipo de investimento e pode ser mudado na página da posição.
      </p>
    </>
  );
}

/** Posição em card expansível: valor e variação no resumo; classe, risco e origem ao abrir. */
function PositionCard({ position }: { position: PositionItem }) {
  return (
    <details className="group overflow-hidden rounded-[1.125rem] border border-line bg-field">
      <summary className="flex min-h-[4.5rem] cursor-pointer list-none items-center gap-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 grow flex-col leading-[1.35]">
          <strong className="text-16">{position.name}</strong>
          <span className="text-13 text-mist">{position.description}</span>
        </span>
        <span className="flex flex-col items-end leading-[1.35]">
          <strong className="text-16 whitespace-nowrap tabular-nums">
            {position.value.formatted}
          </strong>
          {position.originalValue && (
            <span className="text-13 whitespace-nowrap text-mist tabular-nums">
              {position.originalValue}
            </span>
          )}
          <ReturnChange change={position.returnRate} className="text-14" />
        </span>
        <span aria-hidden="true" className="text-mist group-open:rotate-180">
          <Icon name="chevron-down" size={18} />
        </span>
      </summary>
      <div className="flex flex-col gap-3.5 px-4 pt-1 pb-4">
        <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3">
          <Detail label="Classe">{position.assetClassLabel}</Detail>
          <Detail label="Instrumento">{position.instrumentLabel}</Detail>
          <div className="flex flex-col gap-1">
            <dt className="text-13 text-mist">Risco</dt>
            <dd className="m-0">
              <RiskBadge risk={position.risk} label={position.riskLabel} />
            </dd>
          </div>
          <Detail label="% da carteira">{position.share.formatted}</Detail>
          <Detail label="Quantidade">{position.quantity}</Detail>
          <Detail label="Preço médio">{position.averagePrice}</Detail>
        </dl>
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <OriginInfo position={position} />
          <Link
            href={positionHref(position.id)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-sand px-3.5 text-14 font-bold whitespace-nowrap text-canvas no-underline"
          >
            Abrir ativo
            <Icon name="chevron-right" size={16} />
          </Link>
        </div>
      </div>
    </details>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-13 text-mist">{label}</dt>
      <dd
        className={cn(
          "m-0 text-15 font-semibold tabular-nums",
          children ? "text-sand" : "text-caption",
        )}
      >
        {children ?? EMPTY_VALUE}
      </dd>
    </div>
  );
}
