/** Regras puras das escalas dos gráficos do Relatório (valores em reais). */

/** Passo "redondo" (1, 2 ou 5 vezes uma potência de 10) para cerca de `count` faixas. */
function niceStep(span: number, count: number) {
  const raw = Math.max(span, 1) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 5 ? 5 : 10) * power;
}

/** Escala que cobre os valores com folga e as linhas de grade nela (regra pura, testada). */
export function niceScale(input: number[], count = 3, fromZero = false) {
  const values = input.length > 0 ? input : [0];
  const lo = fromZero ? 0 : Math.min(...values);
  const hi = Math.max(...values, lo + 1);
  const step = niceStep(hi - lo, count);
  const min = fromZero ? 0 : Math.floor(lo / step) * step;
  const max = Math.max(Math.ceil(hi / step) * step, min + step);
  const ticks: number[] = [];
  for (let tick = min; tick <= max + step / 2; tick += step) ticks.push(tick);
  return { min, max, ticks };
}

/** "16 mil", "1,2 mi", "800", "−2 mil" (`compact`: "16", "1,2 mi"). */
export function axisMoney(value: number, compact = false) {
  const sign = value < 0 ? "−" : "";
  const abs = Math.abs(value);
  if (abs >= 1_000_000)
    return `${sign}${(abs / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
  if (abs >= 1000) {
    const k = (abs / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 });
    return compact ? `${sign}${k}` : `${sign}${k} mil`;
  }
  return `${sign}${Math.round(abs)}`;
}
