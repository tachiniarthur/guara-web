import { formatDate } from "@/lib/format";
import { capitalize } from "@/lib/text";

/** Meses em `yyyy-MM`, sempre no calendário de São Paulo. */

export const MONTHS = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

type MonthLabels = { name: string; short: string; long: string };

/** Mês de São Paulo de uma data: "novembro", "Nov 2026", "Novembro 2026". */
export function monthLabels(now: Date): MonthLabels {
  const [year, month] = formatDate(now, "yyyy-MM").split("-").map(Number) as [number, number];
  const name = MONTHS[month - 1]!;
  return {
    name,
    short: `${capitalize(name.slice(0, 3))} ${year}`,
    long: `${capitalize(name)} ${year}`,
  };
}

const isMonth = (value: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

/** O mês `yyyy-MM` deslocado em `delta` meses (`-1` = o anterior). */
export function shiftMonth(month: string, delta: number): string {
  const [year, m] = month.split("-").map(Number) as [number, number];
  const date = new Date(Date.UTC(year, m - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Quantos meses de `from` até `to` (`yyyy-MM`; negativo se `to` vem antes). */
export function monthsBetween(from: string, to: string): number {
  const [fy, fm] = from.split("-").map(Number) as [number, number];
  const [ty, tm] = to.split("-").map(Number) as [number, number];
  return (ty - fy) * 12 + (tm - fm);
}

/** Último dia do mês `yyyy-MM` ("2026-02-28"). */
export function lastDayOf(month: string): string {
  const [year, m] = month.split("-").map(Number) as [number, number];
  const day = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return `${month}-${String(day).padStart(2, "0")}`;
}

/** Rótulos de um mês `yyyy-MM`, como `monthLabels`. */
export function labelsOfMonth(month: string): MonthLabels {
  return monthLabels(new Date(`${month}-15T12:00:00-03:00`));
}

/**
 * Mês `yyyy-MM` válido entre `oldest` meses atrás e o mês atual (São Paulo); fora disso, `null`.
 * Para o mês vindo do endereço (`?mes=`) ou guardado.
 */
export function pastMonthOrNull(
  value: string | null | undefined,
  now: Date,
  oldest = 11,
): string | null {
  if (!value || !isMonth(value)) return null;
  const back = monthsBetween(value, formatDate(now, "yyyy-MM"));
  return back >= 0 && back <= oldest ? value : null;
}

/**
 * Mês `yyyy-MM` depois do atual (São Paulo), até `ahead` meses à frente; fora disso, `null`. Para
 * o mês da projeção escolhido em Gastos.
 */
export function futureMonthOrNull(
  value: string | null | undefined,
  now: Date,
  ahead = 12,
): string | null {
  if (!value || !isMonth(value)) return null;
  const forward = monthsBetween(formatDate(now, "yyyy-MM"), value);
  return forward >= 1 && forward <= ahead ? value : null;
}
