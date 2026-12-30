"use client";

import { useId, useState } from "react";

import { FilterEmptyBlock } from "@/components/states/state-block";
import { cn } from "@/lib/utils";

import {
  INITIAL_HOLDINGS_FILTER,
  toHoldingsSections,
  type HoldingsFilter,
} from "../holdings-filter";
import type { PositionsScreenData } from "../positions-screen";
import { useClosedGroups } from "../use-closed-groups";
import { classBannerClass } from "./class-banner";
import { HoldingsFilters } from "./holdings-filters";
import { HoldingsList, HoldingsTable } from "./holdings-list";

/**
 * Todas as posições com busca, agrupamento (lista ou por classe), ordenação e filtro de origem.
 * No celular, uma lista; a partir do tablet, uma tabela dentro de um card.
 */
export function HoldingsBrowser({ data }: { data: PositionsScreenData }) {
  const [filter, setFilter] = useState(INITIAL_HOLDINGS_FILTER);
  const { isClosed, toggle } = useClosedGroups();
  const listId = useId();
  const sections = toHoldingsSections(data.classes, filter);
  const isEmpty = sections.length === 0;
  const listProps = {
    sections,
    listId,
    // Buscando, todas ficam abertas (nenhum resultado fica escondido).
    isOpen: (id: string) => filter.query.trim() !== "" || !isClosed(id),
    onToggle: toggle,
  };

  return (
    <section className="flex min-w-0 flex-col gap-4 @tab:gap-3.5 @tab:rounded-card @tab:border @tab:border-line @tab:bg-card @tab:p-5.5 @desk:p-6">
      <HoldingsFilters
        filter={filter}
        onChange={(changes) => setFilter((current) => ({ ...current, ...changes }))}
      />
      {isEmpty ? (
        <NothingFound
          filter={filter}
          onClear={() =>
            setFilter((current) => ({
              ...current,
              origin: INITIAL_HOLDINGS_FILTER.origin,
              query: INITIAL_HOLDINGS_FILTER.query,
            }))
          }
        />
      ) : (
        <>
          <HoldingsList {...listProps} />
          <HoldingsTable {...listProps} />
        </>
      )}
      <div
        className={cn(
          "flex items-baseline justify-between border-t border-line-strong pt-3.5",
          isEmpty && "@max-tab:hidden",
        )}
      >
        <strong className="font-display text-17">Total da carteira</strong>
        <span className="font-display text-22 leading-[1.1] font-extrabold tracking-[-0.01em] text-sand tabular-nums">
          {data.total.formatted}
        </span>
      </div>
    </section>
  );
}

function NothingFound({ filter, onClear }: { filter: HoldingsFilter; onClear: () => void }) {
  const query = filter.query.trim();
  const message = query
    ? `Nenhuma posição com “${query}”. Tente outro nome ou ticker.`
    : "Nenhuma posição dessa origem na carteira.";
  return (
    <>
      <div className={cn("flex min-h-85 flex-col @tab:hidden", classBannerClass)}>
        <FilterEmptyBlock onClear={onClear}>{message}</FilterEmptyBlock>
      </div>
      <FilterEmptyBlock onClear={onClear} className="hidden @tab:flex">
        {message}
      </FilterEmptyBlock>
    </>
  );
}
