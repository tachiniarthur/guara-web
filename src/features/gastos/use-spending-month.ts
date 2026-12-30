import { formatDate } from "@/lib/format";
import { futureMonthOrNull, labelsOfMonth, pastMonthOrNull, shiftMonth } from "@/lib/months";
import { useChosenSpendingMonth } from "@/stores/spending-month";

import type { MonthOption } from "./components/month-picker";

/** Meses com gasto real que o seletor oferece, contando o atual. */
const PAST_MONTHS = 12;

/**
 * Opções do seletor de mês, do mais novo ao mais velho: a previsão dos próximos meses, o mês atual
 * e os anteriores.
 */
function spendingMonthOptions(currentMonth: string, projectedMonths: number): MonthOption[] {
  const toOption = (delta: number, section: string): MonthOption => {
    const value = shiftMonth(currentMonth, delta);
    return { value, long: labelsOfMonth(value).long, section };
  };
  return [
    ...Array.from({ length: projectedMonths }, (_, index) =>
      toOption(projectedMonths - index, "Previsão"),
    ),
    ...Array.from({ length: PAST_MONTHS }, (_, index) => toOption(-index, "Gasto real")),
  ];
}

/** O mês escolhido em Gastos: o atual, um anterior (gasto real) ou um dos próximos (previsão). */
export function useSpendingMonth({ projectedMonths }: { projectedMonths: number }) {
  const now = new Date();
  const currentMonth = formatDate(now, "yyyy-MM");
  const chosen = useChosenSpendingMonth((state) => state.month);
  const setChosen = useChosenSpendingMonth((state) => state.setMonth);
  // Um mês guardado que já saiu da lista (virou o ano) volta ao atual.
  const pastMonth = pastMonthOrNull(chosen, now, PAST_MONTHS - 1);
  const futureMonth = futureMonthOrNull(chosen, now, projectedMonths);
  const shownMonth = futureMonth ?? pastMonth ?? currentMonth;
  const labels = labelsOfMonth(shownMonth);
  const isSameYear = shownMonth.slice(0, 4) === currentMonth.slice(0, 4);
  const shortName = labels.short.slice(0, 3);
  return {
    futureMonth,
    /** Mês pedido à API; `null` = o atual. */
    requestedMonth: pastMonth === currentMonth ? null : pastMonth,
    shownMonth,
    labels,
    /** No celular, só o mês ("Out"); de outro ano, com o ano ("Out/25"). */
    compactLabel: isSameYear ? shortName : `${shortName}/${shownMonth.slice(2, 4)}`,
    options: spendingMonthOptions(currentMonth, projectedMonths),
    selectMonth: (month: string | null) => setChosen(month === currentMonth ? null : month),
  };
}
