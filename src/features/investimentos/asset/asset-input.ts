import { parseDecimalInput, parseMoneyInput, toMoneyInputText } from "@/lib/money-input";

import type { AssetPosition } from "./asset-screen";

/** O que a página do ativo grava: só o que mudou na posição. */
export type PositionChanges = {
  name?: string;
  quantity?: string;
  averagePriceCents?: number;
  manualValueCents?: number;
};

/** O que está escrito no diálogo de correção. */
export type PositionFields = {
  name: string;
  quantity: string;
  averagePrice: string;
  currentValue: string;
};

export type MovementKind = "contribution" | "redemption";
export type MovementInput = {
  kind: MovementKind;
  quantity?: string;
  occurredOn: string;
} & ({ amountCents: number } | { originalAmount: string });

export type MovementFields = {
  kind: MovementKind;
  amount: string;
  quantity: string;
  occurredOn: string;
};

/**
 * O que dá para corrigir além do nome: com ticker, quantidade e preço médio; sem ticker, o valor
 * de hoje. Nos EUA, só o nome (o preço médio em reais sai do dólar da compra).
 */
export function getEditableNumbers({
  hasTicker,
  exchangeLabel,
}: AssetPosition): "purchase" | "value" | null {
  if (!hasTicker) return "value";
  return exchangeLabel === null ? "purchase" : null;
}

export function toPositionFields({ form }: AssetPosition): PositionFields {
  return {
    name: form.name,
    quantity: form.quantity.replace(".", ","),
    averagePrice: toMoneyInputText(form.averagePriceCents),
    currentValue: toMoneyInputText(form.manualValueCents),
  };
}

export function readPositionFields(
  fields: PositionFields,
  position: AssetPosition,
): { changes: PositionChanges } | { error: string } {
  const { form } = position;
  const name = fields.name.trim();
  if (!name) return { error: "Informe o nome." };
  const changes: PositionChanges = name === form.name ? {} : { name };

  const editable = getEditableNumbers(position);
  if (editable === "purchase") {
    const quantity = readQuantity(fields.quantity);
    if (quantity === null) return { error: "Informe a quantidade." };
    const averagePriceCents = parseMoneyInput(fields.averagePrice);
    if (averagePriceCents === null) return { error: "Informe o preço médio." };
    if (Number(quantity) !== Number(form.quantity)) changes.quantity = quantity;
    if (averagePriceCents !== form.averagePriceCents) changes.averagePriceCents = averagePriceCents;
  }
  if (editable === "value") {
    const manualValueCents = parseMoneyInput(fields.currentValue);
    if (manualValueCents === null) return { error: "Informe o valor de hoje." };
    if (manualValueCents !== form.manualValueCents) changes.manualValueCents = manualValueCents;
  }
  return { changes };
}

export function readMovement(
  { kind, amount, quantity: quantityText, occurredOn }: MovementFields,
  { hasTicker, form }: AssetPosition,
  today: string,
): { movement: MovementInput } | { error: string } {
  const quantity = hasTicker ? readQuantity(quantityText) : undefined;
  if (quantity === null) return { error: "Informe a quantidade." };
  if (!occurredOn || occurredOn > today) return { error: "A data não pode ser futura." };
  const basics = { kind, quantity, occurredOn };
  if (form.currency === "USD") {
    const originalAmount = parseDecimalInput(amount);
    if (originalAmount === null || Number(originalAmount) <= 0) {
      return { error: "Informe o valor em US$." };
    }
    return { movement: { ...basics, originalAmount } };
  }
  const amountCents = parseMoneyInput(amount);
  if (amountCents === null) return { error: "Informe o valor." };
  return { movement: { ...basics, amountCents } };
}

/** `null`: vazio, inválido ou zero. */
function readQuantity(text: string): string | null {
  const quantity = parseDecimalInput(text);
  return quantity !== null && Number(quantity) > 0 ? quantity : null;
}
