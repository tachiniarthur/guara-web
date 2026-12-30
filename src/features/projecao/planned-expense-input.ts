import { formatDate } from "@/lib/format";
import { shiftMonth } from "@/lib/live-format";
import { parseMoneyInput, toMoneyInputText } from "@/lib/money-input";

/** O corpo de `POST` e `PATCH /v1/planned-expenses`. */
export type PlannedExpenseInput = {
  name: string;
  amountCents: number;
  startMonth: string;
  /** `null` = sem data para acabar. */
  endMonth: string | null;
};

export type PlannedExpenseFields = {
  name: string;
  amount: string;
  startMonth: string;
  hasEnd: boolean;
  endMonth: string;
};

export const MAX_NAME_LENGTH = 80;
const MONTH_FORMAT = /^\d{4}-\d{2}$/;

/** Mês atual em São Paulo ("2026-11"). */
export function getCurrentMonth(now = new Date()): string {
  return formatDate(now, "yyyy-MM");
}

/** Um gasto novo começa no próximo mês, sem data para acabar. */
export function getNewExpenseFields(currentMonth: string): PlannedExpenseFields {
  return {
    name: "",
    amount: "",
    startMonth: shiftMonth(currentMonth, 1),
    hasEnd: false,
    endMonth: "",
  };
}

/** Os campos preenchidos com um gasto já salvo. */
export function getSavedExpenseFields(expense: {
  name: string;
  amount: { cents: number | null };
  startMonth: string;
  endMonth: string | null;
}): PlannedExpenseFields {
  return {
    name: expense.name,
    amount: toMoneyInputText(expense.amount.cents),
    startMonth: expense.startMonth,
    hasEnd: expense.endMonth !== null,
    endMonth: expense.endMonth ?? "",
  };
}

/** Um gasto que já acabou nunca entraria na previsão. */
export function getEndMonthError(endMonth: string, currentMonth: string): string | null {
  if (!MONTH_FORMAT.test(endMonth)) return "Escolha o último mês.";
  if (endMonth <= currentMonth) return "O último mês precisa ser depois do mês atual.";
  return null;
}

export function readPlannedExpense(
  fields: PlannedExpenseFields,
  currentMonth: string,
): { input: PlannedExpenseInput } | { error: string } {
  const name = fields.name.trim();
  if (!name) return { error: "Dê um nome ao gasto." };
  const amountCents = parseMoneyInput(fields.amount);
  if (amountCents === null) return { error: "Informe o valor por mês." };
  if (!MONTH_FORMAT.test(fields.startMonth)) return { error: "Escolha o mês de início." };
  if (!fields.hasEnd) {
    return { input: { name, amountCents, startMonth: fields.startMonth, endMonth: null } };
  }
  if (fields.endMonth && fields.endMonth < fields.startMonth) {
    return { error: "O fim não pode ser antes do início." };
  }
  const endMonthError = getEndMonthError(fields.endMonth, currentMonth);
  if (endMonthError) return { error: endMonthError };
  return {
    input: { name, amountCents, startMonth: fields.startMonth, endMonth: fields.endMonth },
  };
}
