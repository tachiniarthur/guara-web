import Link from "next/link";
import type { ReactNode } from "react";

import { Collapse } from "@/components/ui/collapse";
import { SlideCell, slideRowClass } from "@/components/ui/slide-cell";
import { cn } from "@/lib/utils";

import type { HoldingsSection } from "../holdings-filter";
import type { PositionItem } from "../investments-screen";
import { positionHref } from "../position-href";
import { ClassBanner } from "./class-banner";
import { ReturnChange, RiskPill } from "./position-parts";

type HoldingsListProps = {
  sections: HoldingsSection[];
  /** Prefixo dos ids das listas que cada faixa mostra e esconde. */
  listId: string;
  isOpen: (sectionId: string) => boolean;
  onToggle: (sectionId: string) => void;
};

/** Celular: uma lista por classe. */
export function HoldingsList({ sections, listId, isOpen, onToggle }: HoldingsListProps) {
  return (
    <div className="flex flex-col gap-1 @tab:hidden">
      {sections.map(({ id, banner, positions }) => {
        const isExpanded = !banner || isOpen(id);
        const controls = `${listId}-lista-${id}`;
        return (
          <div key={id} className="contents">
            {banner && (
              <ClassBanner
                {...banner}
                isExpanded={isExpanded}
                onToggle={() => onToggle(id)}
                controls={controls}
              />
            )}
            <Collapse open={isExpanded}>
              <ul id={controls} className="m-0 flex list-none flex-col p-0">
                {positions.map((position) => (
                  <HoldingItem key={position.id} position={position} />
                ))}
              </ul>
            </Collapse>
          </div>
        );
      })}
    </div>
  );
}

const COLUMNS = ["Ativo", "Risco", "Origem", "Total", "% carteira", "Rentabilidade"];

/** Tablet e desktop: a tabela, com um grupo de linhas por classe. */
export function HoldingsTable({ sections, listId, isOpen, onToggle }: HoldingsListProps) {
  return (
    <table className="hidden w-full border-collapse text-14 @tab:table">
      <thead>
        <tr className="border-b border-line-strong">
          {COLUMNS.map((label, index) => (
            <th
              key={label}
              scope="col"
              className={cn(
                "px-2 py-2.5 text-12 font-bold text-caption",
                index === 0 ? "text-left" : "text-center",
              )}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      {sections.map(({ id, banner, positions }) => {
        const isExpanded = !banner || isOpen(id);
        const controls = `${listId}-tabela-${id}`;
        return (
          <SectionRows
            key={id}
            banner={
              banner && (
                <ClassBanner
                  {...banner}
                  isExpanded={isExpanded}
                  onToggle={() => onToggle(id)}
                  controls={controls}
                />
              )
            }
            rowsId={controls}
            positions={positions}
            isOpen={isExpanded}
          />
        );
      })}
    </table>
  );
}

function SectionRows({
  banner,
  rowsId,
  positions,
  isOpen,
}: {
  banner: ReactNode;
  rowsId: string;
  positions: PositionItem[];
  isOpen: boolean;
}) {
  return (
    <>
      {banner && (
        <tbody>
          <tr>
            <td colSpan={COLUMNS.length} className="px-0 pt-2 pb-1">
              {banner}
            </td>
          </tr>
        </tbody>
      )}
      <tbody id={rowsId} inert={!isOpen}>
        {positions.map((position) => (
          <HoldingRow key={position.id} position={position} isOpen={isOpen} />
        ))}
      </tbody>
    </>
  );
}

/** Posição no celular: nome, risco e origem à esquerda; total, peso e variação à direita. */
function HoldingItem({ position }: { position: PositionItem }) {
  return (
    <li className="flex items-center gap-3 border-b border-line py-3">
      <div className="flex min-w-0 grow flex-col">
        <Link
          href={positionHref(position.id)}
          className="flex flex-col leading-[1.35] text-sand no-underline hover:underline"
        >
          <strong className="text-15">{position.name}</strong>
          <span className="overflow-hidden text-12 whitespace-nowrap text-caption">
            {position.description}
          </span>
        </Link>
        <span className="mt-1 flex items-center gap-1.5">
          <RiskPill position={position} />
          <span className="text-12 text-caption">{position.originLabel}</span>
        </span>
      </div>
      <span className="flex shrink-0 flex-col items-end leading-[1.35]">
        <strong className="whitespace-nowrap tabular-nums">{position.value.formatted}</strong>
        <span className="text-12 text-mist">{position.share.formatted} da carteira</span>
        <ReturnChange change={position.returnRate} className="text-13" arrowClassName="text-10" />
      </span>
    </li>
  );
}

const cellClass = "px-2 py-2.5 text-center";

function HoldingRow({ position, isOpen }: { position: PositionItem; isOpen: boolean }) {
  return (
    <tr className={slideRowClass(isOpen)}>
      <SlideCell open={isOpen} className="px-2 py-2.5 text-left">
        <Link
          href={positionHref(position.id)}
          className="flex flex-col leading-[1.3] text-sand no-underline hover:underline"
        >
          <strong>{position.name}</strong>
          <span className="text-12 text-caption">{position.description}</span>
        </Link>
      </SlideCell>
      <SlideCell open={isOpen} className={cellClass}>
        <RiskPill position={position} />
      </SlideCell>
      <SlideCell open={isOpen} className={cn(cellClass, "text-12 text-mist")}>
        {position.originLabel}
      </SlideCell>
      <SlideCell
        open={isOpen}
        className={cn(cellClass, "font-bold whitespace-nowrap tabular-nums")}
      >
        {position.value.formatted}
      </SlideCell>
      <SlideCell open={isOpen} className={cn(cellClass, "tabular-nums")}>
        {position.share.formatted}
      </SlideCell>
      <SlideCell open={isOpen} className={cellClass}>
        <ReturnChange change={position.returnRate} className="text-13" arrowClassName="text-10" />
      </SlideCell>
    </tr>
  );
}
