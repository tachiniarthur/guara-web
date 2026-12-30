import {
  decimalToCents,
  parseDecimalInput,
  parseMoneyInput,
  toMoneyInputText,
} from "@/lib/money-input";
import type { GoalDraft } from "@/stores/goal-draft";

import type { GoalView } from "./goals-screen";

/** O corpo de `POST /v1/goals`; no `PATCH`, só o que mudou. */
export type GoalInput = {
  name: string;
  targetCents: number;
  targetDate: string;
  progressSource: GoalView["source"];
  currentAmountCents?: number;
  positionIds?: string[];
};

/** O que está escrito nos campos do formulário. */
export type GoalFields = {
  name: string;
  target: string;
  targetDate: string;
  source: GoalView["source"];
  currentAmount: string;
  positionIds: string[];
};

export const EMPTY_GOAL_FIELDS: GoalFields = {
  name: "",
  target: "",
  targetDate: "",
  source: "manual",
  currentAmount: "",
  positionIds: [],
};

/** O formulário já preenchido com os números de uma simulação. */
export function toDraftFields(draft: GoalDraft): GoalFields {
  return {
    ...EMPTY_GOAL_FIELDS,
    name: draft.name,
    target: toMoneyInputText(draft.targetCents),
    targetDate: draft.targetDate,
    currentAmount: toMoneyInputText(draft.currentAmountCents),
  };
}

export function toGoalFields(saved: GoalView["form"]): GoalFields {
  return {
    name: saved.name,
    target: toMoneyInputText(saved.targetCents),
    targetDate: saved.targetDate,
    source: saved.progressSource,
    currentAmount: toMoneyInputText(saved.currentAmountCents),
    positionIds: saved.positionIds,
  };
}

/** Confere os campos. `savedDate`: a data da meta que está sendo corrigida, que já pode ter passado. */
export function readGoalFields(
  fields: GoalFields,
  { today, savedDate }: { today: string; savedDate?: string },
): { input: GoalInput } | { error: string } {
  const name = fields.name.trim();
  if (!name) return { error: "Dê um nome para a meta." };
  const targetCents = parseMoneyInput(fields.target);
  if (targetCents === null) return { error: "Informe quanto você quer juntar." };
  const { targetDate, source, positionIds } = fields;
  if (!targetDate) return { error: "Escolha a data da meta." };
  if (targetDate < today && targetDate !== savedDate) {
    return { error: "A data da meta não pode estar no passado." };
  }
  const basics = { name, targetCents, targetDate, progressSource: source };
  if (source === "positions") {
    if (positionIds.length === 0) return { error: "Escolha ao menos uma posição." };
    return { input: { ...basics, positionIds } };
  }
  const currentAmountCents = readCurrentAmount(fields.currentAmount);
  if (currentAmountCents === null) return { error: "Confira o valor já guardado." };
  return { input: { ...basics, currentAmountCents } };
}

/** Vazio vale "ainda não guardei nada" (0). `null`: o texto não é um valor. */
function readCurrentAmount(text: string): number | null {
  if (text.trim() === "") return 0;
  const decimal = parseDecimalInput(text);
  return decimal === null ? null : decimalToCents(decimal);
}

/** Só o que mudou na meta, para o `PATCH`. */
export function getGoalChanges(saved: GoalView["form"], next: GoalInput): Partial<GoalInput> {
  const changes: Partial<GoalInput> = {};
  if (next.name !== saved.name) changes.name = next.name;
  if (next.targetCents !== saved.targetCents) changes.targetCents = next.targetCents;
  if (next.targetDate !== saved.targetDate) changes.targetDate = next.targetDate;
  if (next.progressSource !== saved.progressSource) changes.progressSource = next.progressSource;
  if (
    next.currentAmountCents !== undefined &&
    next.currentAmountCents !== (saved.currentAmountCents ?? undefined)
  ) {
    changes.currentAmountCents = next.currentAmountCents;
  }
  if (next.positionIds && !hasSameIds(next.positionIds, saved.positionIds)) {
    changes.positionIds = next.positionIds;
  }
  return changes;
}

const hasSameIds = (left: string[], right: string[]) =>
  left.length === right.length && left.every((id) => right.includes(id));

/** O que a prévia da API precisa. `null` enquanto falta o valor ou uma data válida. */
export function toPreviewQuery(fields: GoalFields, today: string): string | null {
  const targetCents = parseMoneyInput(fields.target);
  if (targetCents === null || fields.targetDate < today) return null;
  const query = new URLSearchParams({
    targetCents: String(targetCents),
    targetDate: fields.targetDate,
  });
  if (fields.source === "manual") {
    query.set("currentAmountCents", String(readCurrentAmount(fields.currentAmount) ?? 0));
  } else if (fields.positionIds.length > 0) {
    query.set("positionIds", fields.positionIds.join(","));
  }
  return query.toString();
}
