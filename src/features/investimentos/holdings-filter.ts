import { matchesSearch } from "@/lib/text-search";

import type { PositionClass, PositionItem } from "./investments-screen";

export type Grouping = "list" | "class";
export type HoldingsSort = "value" | "return";
export type OriginFilter = "all" | PositionItem["origin"];

export type HoldingsFilter = {
  grouping: Grouping;
  sort: HoldingsSort;
  origin: OriginFilter;
  query: string;
};

export const INITIAL_HOLDINGS_FILTER: HoldingsFilter = {
  grouping: "class",
  sort: "value",
  origin: "all",
  query: "",
};

/** Um bloco da lista: uma classe ou, sem agrupar, a carteira toda (sem faixa). */
export type HoldingsSection = {
  id: string;
  banner: { label: string; countLabel: string; total?: { amount: string; share: string } } | null;
  positions: PositionItem[];
};

/** As posições que passam no filtro, na ordem escolhida e agrupadas por classe ou numa lista só. */
export function toHoldingsSections(
  classes: PositionClass[],
  filter: HoldingsFilter,
): HoldingsSection[] {
  const { grouping, sort } = filter;
  const select = (positions: PositionItem[]) =>
    positions.filter((position) => matchesFilter(position, filter)).sort(COMPARE[sort]);

  if (grouping === "list") {
    const positions = select(classes.flatMap((group) => group.positions));
    return positions.length === 0 ? [] : [{ id: "all", banner: null, positions }];
  }
  return classes
    .map((group) => ({ group, positions: select(group.positions) }))
    .filter(({ positions }) => positions.length > 0)
    .map(({ group, positions }) => ({
      id: group.assetClass,
      positions,
      banner: { label: group.label, ...toBannerNumbers(group, positions, filter) },
    }));
}

/** Se algum filtro esconde posições (a ordem e o agrupamento não escondem nada). */
export function isFiltering({ origin, query }: HoldingsFilter): boolean {
  return origin !== "all" || query.trim() !== "";
}

const byValue = (a: PositionItem, b: PositionItem) => (b.value.cents ?? 0) - (a.value.cents ?? 0);
const byReturn = (a: PositionItem, b: PositionItem) =>
  (b.returnRate.value ?? -Infinity) - (a.returnRate.value ?? -Infinity);
const COMPARE: Record<HoldingsSort, typeof byValue> = { value: byValue, return: byReturn };

function matchesFilter(
  { name, description, origin }: PositionItem,
  filter: HoldingsFilter,
): boolean {
  const hasOrigin = filter.origin === "all" || origin === filter.origin;
  return hasOrigin && matchesSearch(`${name} ${description}`, filter.query);
}

/** Com filtro, o total da classe inteira não combina com as linhas que sobraram: só a contagem. */
function toBannerNumbers(
  { countLabel, total, share }: PositionClass,
  { length }: PositionItem[],
  filter: HoldingsFilter,
) {
  if (isFiltering(filter)) {
    return { countLabel: length === 1 ? "1 posição" : `${length} posições` };
  }
  return { countLabel, total: { amount: total.formatted, share: share.formatted } };
}
