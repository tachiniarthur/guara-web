const CENTS_PER_REAL = 100;

/** Marcas da escala: 0, um terço, dois terços e o topo ("2 mil", "4 mil"…). */
export function moneyTicks(topCents: number) {
  return [0, 1, 2, 3].map((part) => {
    const value = (topCents / 3) * part;
    return { value, label: axisLabel(value) };
  });
}

/** Valor curto para o eixo: "0", "200", "2 mil". */
export function axisLabel(cents: number) {
  const reais = cents / CENTS_PER_REAL;
  return reais >= 1000
    ? `${(reais / 1000).toLocaleString("pt-BR")} mil`
    : reais.toLocaleString("pt-BR");
}

/** Topo da escala: o maior valor arredondado para cima (múltiplo de `step`), nunca menor que `min`. */
export function scaleTop(values: number[], step: number, min: number) {
  const peak = Math.max(0, ...values);
  return Math.max(min, Math.ceil(peak / step) * step);
}
