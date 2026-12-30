import { dropdownPillClass, filterChipClass } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { PillToggle } from "@/components/ui/pill-toggle";
import { SearchField } from "@/components/ui/search-field";
import { cn } from "@/lib/utils";

import type { Grouping, HoldingsFilter, HoldingsSort, OriginFilter } from "../holdings-filter";

const GROUPINGS: { value: Grouping; label: string }[] = [
  { value: "list", label: "Lista" },
  { value: "class", label: "Por classe" },
];

const SORTS: Record<HoldingsSort, string> = {
  value: "Maior valor",
  return: "Maior rentabilidade",
};

const ORIGINS: { value: OriginFilter; label: string }[] = [
  { value: "all", label: "Todas as origens" },
  { value: "open_finance", label: "Open Finance" },
  { value: "manual", label: "Cadastro manual" },
];

/** Busca, agrupamento, ordem e origem das posições. */
export function HoldingsFilters({
  filter,
  onChange,
}: {
  filter: HoldingsFilter;
  onChange: (changes: Partial<HoldingsFilter>) => void;
}) {
  return (
    <div className="contents @desk:grid @desk:grid-cols-[minmax(0,1fr)_auto] @desk:items-center @desk:gap-4">
      <SearchField
        label="Buscar por nome ou código (ex.: HGLG11)"
        size="list"
        value={filter.query}
        onValueChange={(query) => onChange({ query })}
      />
      <div className="contents @desk:flex @desk:items-center @desk:justify-end @desk:gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5 @desk:contents">
          <PillToggle
            label="Agrupar"
            options={GROUPINGS}
            value={filter.grouping}
            onChange={(grouping) => onChange({ grouping })}
          />
          <SortSelect value={filter.sort} onChange={(sort) => onChange({ sort })} />
        </div>
        <div
          role="group"
          aria-label="Origem"
          className="-mr-4 flex gap-2 overflow-hidden @desk:mr-0 @desk:flex-wrap @desk:overflow-visible"
        >
          {ORIGINS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter.origin === value}
              onClick={() => onChange({ origin: value })}
              className={filterChipClass(filter.origin === value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SortSelect({
  value,
  onChange,
}: {
  value: HoldingsSort;
  onChange: (sort: HoldingsSort) => void;
}) {
  return (
    <label className={cn(dropdownPillClass, "relative")}>
      <Icon name="sort" size={16} />
      <span className="sr-only">Ordenar por</span>
      {SORTS[value]}
      <Icon name="chevron-down" size={14} />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value === "return" ? "return" : "value")}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {Object.entries(SORTS).map(([sort, label]) => (
          <option key={sort} value={sort}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
