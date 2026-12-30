"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { MataArt } from "@/components/ui/mata-art";
import { RiskBadge } from "@/components/ui/risk-badge";
import { SlideCell, slideRowClass } from "@/components/ui/slide-cell";
import { EMPTY_VALUE } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { PositionClass, PositionItem, PositionsOverview } from "../investments-screen";
import { positionHref } from "../position-href";
import { useClosedGroups } from "../use-closed-groups";
import { OriginInfo, ReturnChange } from "./position-parts";

// Com o chat aberto ao lado a tabela estreita: o título quebra em duas linhas em vez de invadir
// a coluna vizinha (centralizado, ele passaria dos dois lados). Palavras longas levam hífen
// opcional (\u00AD): "INSTRU-/MENTO" só quando não cabem.
const headerClass =
  "border-b border-line-strong px-2 pb-3 align-bottom text-13 leading-[1.25] font-bold tracking-[.05em] text-balance text-mist uppercase";
const cellClass = "px-3.5 py-3.5 text-center text-15";

// Total com folga para "R$ 15.892,10" numa linha só (e "Quantidade" sem encostar em "Preço médio").
const COLUMNS: { id: string; width: string; label: ReactNode }[] = [
  { id: "asset", width: "15%", label: "Ativo" },
  { id: "class", width: "8%", label: "Classe" },
  { id: "instrument", width: "9%", label: "Instru\u00ADmento" },
  { id: "risk", width: "8%", label: <RiskHeader /> },
  { id: "origin", width: "11%", label: "Origem" },
  { id: "quantity", width: "8%", label: "Quanti\u00ADdade" },
  { id: "average-price", width: "9%", label: "Preço médio" },
  { id: "total", width: "11%", label: "Total" },
  { id: "share", width: "8%", label: "% da carteira" },
  { id: "return", width: "9%", label: "Rentabi\u00ADlidade" },
  { id: "open", width: "4%", label: <span className="sr-only">Abrir ativo</span> },
];

/** As maiores posições da carteira, agrupadas por classe (desktop). */
export function PositionsTable({
  positions: { classes, others },
  total,
}: {
  positions: PositionsOverview;
  total: string;
}) {
  const { isClosed, toggle } = useClosedGroups();
  const tableId = useId();
  return (
    <table className="w-full table-fixed border-collapse">
      <caption className="sr-only">Posições da carteira agrupadas por classe</caption>
      <colgroup>
        {COLUMNS.map(({ id, width }) => (
          <col key={id} style={{ width }} />
        ))}
      </colgroup>
      <thead>
        <tr>
          {COLUMNS.map(({ id, label }) => (
            <th
              key={id}
              scope="col"
              aria-sort={id === "total" ? "descending" : undefined}
              className={cn(headerClass, id === "asset" ? "px-3.5 text-left" : "text-center")}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      {classes.map((group) => (
        <ClassRows
          key={group.assetClass}
          group={group}
          rowsId={`${tableId}-${group.assetClass}`}
          isExpanded={!isClosed(group.assetClass)}
          onToggle={() => toggle(group.assetClass)}
        />
      ))}
      {others && <OthersRow others={others} />}
      <tfoot>
        <tr>
          <th
            scope="row"
            colSpan={7}
            className="px-3.5 pt-4.5 pb-1 text-left font-display text-18 font-bold"
          >
            Total da carteira
          </th>
          {/* Centralizado na coluna Total; se o Fraunces 20 passar da largura, sobra igual dos dois lados. */}
          <td className="px-3.5 pt-4.5 pb-1 font-display text-20 font-extrabold whitespace-nowrap tabular-nums">
            <span className="flex justify-center">{total}</span>
          </td>
          <td className="px-3.5 pt-4.5 pb-1 text-center text-16 font-bold tabular-nums">100%</td>
          <td colSpan={2} />
        </tr>
      </tfoot>
    </table>
  );
}

function RiskHeader() {
  return (
    <>
      Risco
      <span
        title="Risco padrão do tipo de investimento. Dá para mudar na página da posição."
        aria-label="De onde vem o risco"
        className="ml-1.5 inline-flex align-[-2px] text-caption"
      >
        <Icon name="info" size={14} />
      </span>
    </>
  );
}

function ClassRows({
  group,
  rowsId,
  isExpanded,
  onToggle,
}: {
  group: PositionClass;
  rowsId: string;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tbody>
        <tr>
          <th scope="rowgroup" colSpan={11} className="pt-2 pb-1.5 text-left font-normal">
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-controls={rowsId}
              onClick={onToggle}
              className="relative isolate grid w-full pressable grid-cols-[68fr_11fr_8fr_13fr] items-center overflow-hidden rounded-[0.875rem] border border-sand/25 bg-mata p-0 text-left text-sand"
            >
              <MataArt className="absolute inset-0 -z-20 size-full" align="right" />
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,17,14,0.85)_0%,rgba(11,17,14,0.55)_55%,rgba(11,17,14,0.2)_100%)]"
              />
              <span className="flex items-center gap-2 px-3.5 py-3 text-15 font-bold text-sand">
                <Icon
                  name="chevron-down"
                  size={18}
                  className={cn(
                    "shrink-0 text-mist transition-transform duration-(--duration-move) ease-out-soft",
                    !isExpanded && "-rotate-90",
                  )}
                />
                <span>
                  {group.label}{" "}
                  <span className="font-normal text-mist">{`· ${group.countLabel}`}</span>
                </span>
              </span>
              <span className="px-1 py-3 text-center text-15 font-bold whitespace-nowrap tabular-nums">
                {group.total.formatted}
              </span>
              <span className="px-1 py-3 text-center text-15 font-bold tabular-nums">
                {group.share.formatted}
              </span>
              <span />
            </button>
          </th>
        </tr>
      </tbody>
      {/* Os ativos da classe: deslizam para dentro ao abrir e recolhem ao fechar. */}
      <tbody id={rowsId} inert={!isExpanded}>
        {group.positions.map((position) => (
          <PositionRow key={position.id} position={position} isOpen={isExpanded} />
        ))}
      </tbody>
    </>
  );
}

function PositionRow({ position, isOpen }: { position: PositionItem; isOpen: boolean }) {
  const href = positionHref(position.id);
  return (
    <tr className={slideRowClass(isOpen)}>
      <SlideCell open={isOpen} header className={cn(cellClass, "text-left")}>
        <span className="flex flex-col leading-[1.35]">
          <Link
            href={href}
            className="text-16 font-bold text-sand underline decoration-line-strong underline-offset-3"
          >
            {position.name}
          </Link>
          <span className="text-13 text-mist">{position.description}</span>
        </span>
      </SlideCell>
      <SlideCell open={isOpen} className={cellClass}>
        {position.assetClassLabel}
      </SlideCell>
      <SlideCell open={isOpen} className={cellClass}>
        {position.instrumentLabel}
      </SlideCell>
      <SlideCell open={isOpen} className={cellClass}>
        <RiskBadge risk={position.risk} label={position.riskLabel} />
      </SlideCell>
      <SlideCell open={isOpen} className={cellClass}>
        <OriginInfo position={position} />
      </SlideCell>
      <OptionalCell isOpen={isOpen} text={position.quantity} />
      <OptionalCell isOpen={isOpen} text={position.averagePrice} />
      <SlideCell
        open={isOpen}
        className={cn(cellClass, "font-bold whitespace-nowrap tabular-nums")}
      >
        {position.value.formatted}
        {position.originalValue && (
          <span className="block text-13 font-normal text-mist">{position.originalValue}</span>
        )}
      </SlideCell>
      <SlideCell open={isOpen} className={cn(cellClass, "text-soft tabular-nums")}>
        {position.share.formatted}
      </SlideCell>
      <SlideCell open={isOpen} className={cellClass}>
        <ReturnChange change={position.returnRate} />
      </SlideCell>
      <SlideCell open={isOpen} className={cn(cellClass, "pl-1")}>
        <Link
          href={href}
          aria-label={`Abrir ${position.name}`}
          title="Abrir ativo"
          className="inline-flex size-[2.375rem] items-center justify-center rounded-full border border-line-strong text-sand no-underline"
        >
          <Icon name="chevron-right" size={18} />
        </Link>
      </SlideCell>
    </tr>
  );
}

/** Quantidade e preço médio só existem em posição com ticker. */
function OptionalCell({ isOpen, text }: { isOpen: boolean; text: string | null }) {
  return (
    <SlideCell
      open={isOpen}
      className={cn(cellClass, "tabular-nums", text ? "text-sand" : "text-caption")}
    >
      {text ?? EMPTY_VALUE}
    </SlideCell>
  );
}

function OthersRow({ others }: { others: NonNullable<PositionsOverview["others"]> }) {
  return (
    <tbody>
      <tr>
        <th
          scope="row"
          colSpan={7}
          className="border-b border-line-strong px-3.5 py-4 text-left text-15 font-normal text-mist"
        >
          {others.label}{" "}
          <span className="text-caption">· abra a lista completa para ver cada uma</span>
        </th>
        <td className="border-b border-line-strong px-3.5 py-4 text-center text-15 font-bold whitespace-nowrap tabular-nums">
          {others.total.formatted}
        </td>
        <td className="border-b border-line-strong px-3.5 py-4 text-center text-15 text-soft tabular-nums">
          {others.share.formatted}
        </td>
        <td className="border-b border-line-strong" colSpan={2} />
      </tr>
    </tbody>
  );
}
