import { formatMoney } from "@/lib/format";

/** Folga acima e abaixo dos preços, em fração da faixa. */
const RANGE_PADDING = 0.1;
/** Folga quando todos os preços são iguais, em fração do preço. */
const FLAT_PADDING = 0.05;
/** A partir deste valor (R$ 100 mil), o eixo mostra em milhares para caber. */
const THOUSANDS_FROM_CENTS = 10_000_000;
const CENTS_PER_THOUSAND = 100_000;

/** Faixa do eixo, em centavos, que mostra todos os valores com folga (nunca abaixo de zero). */
export function priceRange(cents: number[]): { low: number; high: number } {
  const lowest = Math.min(...cents);
  const highest = Math.max(...cents);
  const padding = (highest - lowest) * RANGE_PADDING || highest * FLAT_PADDING || 1;
  return { low: Math.max(0, lowest - padding), high: highest + padding };
}

/** Rótulo do eixo na moeda do ativo, sem centavos redondos ("R$ 38", "US$ 350", "615 mil"). */
export function priceAxisLabel(cents: number, currency: string): string {
  if (cents >= THOUSANDS_FROM_CENTS) {
    return `${Math.round(cents / CENTS_PER_THOUSAND).toLocaleString("pt-BR")} mil`;
  }
  return formatMoney(Math.round(cents), currency).replace(/,00$/, "");
}

/** Posições das datas no eixo: começo, terços e fim, sem repetir quando há poucos pontos. */
export function dateTickIndexes(count: number): number[] {
  const last = count - 1;
  if (last < 0) return [];
  return [...new Set([0, 1, 2, 3].map((part) => Math.round((last * part) / 3)))];
}
