"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { CheckboxRow, FieldLabel } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Presence } from "@/components/ui/presence";
import { getErrorMessage } from "@/lib/api";
import { shiftMonth } from "@/lib/live-format";

import { getCurrentMonth, getEndMonthError } from "../planned-expense-input";
import {
  useAcceptSuggestion,
  useDismissSuggestion,
  type SuggestedExpense,
} from "../planned-expenses";
import { postponeSuggestions, readPostponedSuggestions } from "../postponed-suggestions";
import { MonthField } from "./month-field";

/** O fim que o campo propõe quando a pessoa marca "Tem data para acabar". */
const PROPOSED_DURATION_MONTHS = 12;

/**
 * Pop-up de gasto recorrente. Abre no máximo um por visita, com a sugestão de maior valor: a
 * pessoa a aceita, diz que não é fixo (não volta) ou deixa todas para depois ("Agora não"). As
 * outras ficam em Gastos futuros. Só é montado no navegador, já com as sugestões carregadas.
 */
export function SuggestionPrompt({ suggestions }: { suggestions: readonly SuggestedExpense[] }) {
  const [suggestion, setSuggestion] = useState(() => {
    const postponed = readPostponedSuggestions();
    return suggestions.find((item) => !postponed.includes(item.key)) ?? null;
  });
  const close = () => setSuggestion(null);
  const postponeAll = () => {
    postponeSuggestions(suggestions.map((item) => item.key));
    close();
  };
  return (
    <Presence show={suggestion !== null}>
      {suggestion && (
        <SuggestionDialog suggestion={suggestion} onAnswered={close} onPostpone={postponeAll} />
      )}
    </Presence>
  );
}

function SuggestionDialog({
  suggestion,
  onAnswered,
  onPostpone,
}: {
  suggestion: SuggestedExpense;
  onAnswered: () => void;
  onPostpone: () => void;
}) {
  const accept = useAcceptSuggestion();
  const dismiss = useDismissSuggestion();
  const currentMonth = getCurrentMonth();
  const [hasEnd, setHasEnd] = useState(false);
  const [endMonth, setEndMonth] = useState(shiftMonth(currentMonth, PROPOSED_DURATION_MONTHS));
  const [endMonthError, setEndMonthError] = useState<string | null>(null);

  const isPending = accept.isPending || dismiss.isPending;
  const apiError = accept.error ?? dismiss.error;
  const error = endMonthError ?? (apiError && getErrorMessage(apiError));

  const add = () => {
    const problem = hasEnd ? getEndMonthError(endMonth, currentMonth) : null;
    setEndMonthError(problem);
    if (problem) return;
    accept.mutate({ suggestion, endMonth: hasEnd ? endMonth : null }, { onSuccess: onAnswered });
  };

  return (
    <ConfirmDialog
      title="Encontramos um gasto que se repete"
      onClose={onPostpone}
      actions={
        <>
          <Button
            variant="ghost"
            size="md"
            disabled={isPending}
            onClick={() => dismiss.mutate(suggestion.key, { onSuccess: onAnswered })}
          >
            Não é fixo
          </Button>
          <Button variant="outline" size="md" disabled={isPending} onClick={onPostpone}>
            Agora não
          </Button>
          <Button variant="primary" size="md" disabled={isPending} onClick={add}>
            <Icon name="plus" size={18} />
            <span>Adicionar</span>
          </Button>
        </>
      }
    >
      <SuggestionSummary suggestion={suggestion} />
      <div className="flex flex-col gap-2">
        <CheckboxRow
          id="sugestao-fim"
          label="Tem data para acabar"
          checked={hasEnd}
          onCheckedChange={setHasEnd}
        />
        {hasEnd && (
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="sugestao-ultimo-mes">Último mês</FieldLabel>
            <MonthField
              id="sugestao-ultimo-mes"
              value={endMonth}
              min={shiftMonth(currentMonth, 1)}
              onChange={setEndMonth}
            />
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="m-0 text-13 text-urucum">
          {error}
        </p>
      )}
    </ConfirmDialog>
  );
}

function SuggestionSummary({ suggestion }: { suggestion: SuggestedExpense }) {
  const { name, amount, streakLabel, monthsLabel } = suggestion;
  return (
    <>
      <div className="flex items-center gap-3 rounded-tile bg-field px-4 py-3.5">
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-canvas text-tucano"
        >
          <Icon name="repeat" size={20} />
        </span>
        <span className="flex min-w-0 grow flex-col">
          <strong className="truncate text-16">{name}</strong>
          <span className="text-13 text-caption">{streakLabel}</span>
        </span>
        <strong className="font-display text-20 tabular-nums">{amount.formatted}</strong>
      </div>
      <DialogText>
        Você gastou cerca de {amount.formatted} com <strong className="text-sand">{name}</strong> em{" "}
        {monthsLabel}. Quer contar com ele nos próximos meses, como um gasto futuro?
      </DialogText>
    </>
  );
}
