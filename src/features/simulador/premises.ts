export type Premises = Record<string, string | number | string[]>;

/** As premissas mexidas como query da API; vazia enquanto valem os números da pessoa. */
export function toPremisesQuery(premises: Partial<Premises>): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(premises)) {
    if (value !== undefined)
      query.set(name, Array.isArray(value) ? value.join(",") : String(value));
  }
  return query.toString();
}

const oneDecimal = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** "4,0% a.a." */
export const formatYearlyRate = (percent: number) => `${oneDecimal.format(percent)}% a.a.`;

export const formatYears = (years: number) => `${years} ${years === 1 ? "ano" : "anos"}`;
export const formatMonths = (months: number) => `${months} ${months === 1 ? "mês" : "meses"}`;
