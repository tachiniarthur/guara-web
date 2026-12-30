const percentFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** "46%", "36,2%". */
export function formatPercent(value: number): string {
  return `${percentFormat.format(value)}%`;
}
