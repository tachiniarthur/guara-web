import { todayInSaoPaulo } from "@/lib/format";
import { parseMoneyInput, toMoneyInputText } from "@/lib/money-input";

/** O que se grava de um imóvel ou veículo. `debtCents: null`: quitado. */
export type BelongingInput = {
  name: string;
  valueCents: number;
  valueDate: string;
  debtCents: number | null;
};

/** O que está escrito nos campos (cadastro e correção usam os mesmos). */
export type BelongingFields = {
  name: string;
  value: string;
  valueDate: string;
  situation: "paid_off" | "financed";
  debt: string;
};

export function createBelongingFields(): BelongingFields {
  return {
    name: "",
    value: "",
    valueDate: todayInSaoPaulo(),
    situation: "paid_off",
    debt: "",
  };
}

export function toBelongingFields(saved: BelongingInput): BelongingFields {
  return {
    name: saved.name,
    value: toMoneyInputText(saved.valueCents),
    valueDate: saved.valueDate,
    situation: saved.debtCents ? "financed" : "paid_off",
    debt: toMoneyInputText(saved.debtCents),
  };
}

export function readBelongingFields(
  fields: BelongingFields,
  today: string,
): { input: BelongingInput } | { error: string } {
  const name = fields.name.trim();
  if (!name) return { error: "Informe um nome." };
  const valueCents = parseMoneyInput(fields.value);
  if (valueCents === null) return { error: "Informe o valor estimado." };
  const { valueDate, situation } = fields;
  if (!valueDate || valueDate > today) return { error: "A data não pode ser futura." };
  const debtCents = situation === "financed" ? parseMoneyInput(fields.debt) : null;
  if (situation === "financed" && debtCents === null) {
    return { error: "Informe o saldo devedor ou marque como quitado." };
  }
  return { input: { name, valueCents, valueDate, debtCents } };
}

/** Os valores já digitados, para a prévia do patrimônio. */
export function readPreviewAmounts({ value, situation, debt }: BelongingFields) {
  return {
    valueCents: parseMoneyInput(value) ?? 0,
    debtCents: situation === "financed" ? (parseMoneyInput(debt) ?? 0) : 0,
  };
}

/** Só o que mudou, para o `PATCH`. Um valor novo leva a data junto (sem ela, a API usa hoje). */
export function getBelongingChanges(
  saved: BelongingInput,
  next: BelongingInput,
): Partial<BelongingInput> {
  const changes: Partial<BelongingInput> = {};
  if (next.name !== saved.name) changes.name = next.name;
  if (next.valueCents !== saved.valueCents) changes.valueCents = next.valueCents;
  if (next.valueDate !== saved.valueDate || changes.valueCents !== undefined) {
    changes.valueDate = next.valueDate;
  }
  if (next.debtCents !== saved.debtCents) changes.debtCents = next.debtCents;
  return changes;
}
