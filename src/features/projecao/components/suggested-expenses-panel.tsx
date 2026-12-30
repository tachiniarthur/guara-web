"use client";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { getErrorMessage } from "@/lib/api";
import { useSession } from "@/lib/session";

import {
  useAcceptSuggestion,
  useDismissSuggestion,
  useSuggestedExpenses,
  type SuggestedExpense,
} from "../planned-expenses";

/** Gastos que se repetem no extrato, para adicionar ou dizer que não são fixos. */
export function SuggestedExpensesPanel() {
  const { live } = useSession();
  const suggestions = useSuggestedExpenses({ enabled: live });
  const accept = useAcceptSuggestion();
  const dismiss = useDismissSuggestion();
  const error = accept.error ?? dismiss.error;

  if (!suggestions.data || suggestions.data.items.length === 0) return null;
  return (
    <Panel className="gap-3 border-tucano/40 p-4 @tab:p-5">
      <PanelHeader
        title="Encontramos gastos que se repetem"
        subtitle="Vieram do seu extrato, com valor parecido em meses seguidos"
      />
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {suggestions.data.items.map((suggestion) => (
          <SuggestionRow
            key={suggestion.key}
            suggestion={suggestion}
            isPending={accept.isPending || dismiss.isPending}
            onAccept={() => accept.mutate({ suggestion, endMonth: null })}
            onDismiss={() => dismiss.mutate(suggestion.key)}
          />
        ))}
      </ul>
      {error && (
        <p role="alert" className="m-0 text-13 text-urucum">
          {getErrorMessage(error)}
        </p>
      )}
    </Panel>
  );
}

function SuggestionRow({
  suggestion,
  isPending,
  onAccept,
  onDismiss,
}: {
  suggestion: SuggestedExpense;
  isPending: boolean;
  onAccept: () => void;
  onDismiss: () => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-tile bg-field px-4 py-3">
      <span className="flex min-w-0 grow flex-col">
        <strong className="truncate text-15">{suggestion.name}</strong>
        <span className="text-13 text-caption">
          {suggestion.amount.formatted} em {suggestion.monthsLabel}
        </span>
      </span>
      <Button variant="ghost" size="sm" disabled={isPending} onClick={onDismiss}>
        Não é fixo
      </Button>
      <Button variant="secondary" size="sm" disabled={isPending} onClick={onAccept}>
        <Icon name="plus" size={16} />
        <span>Adicionar</span>
      </Button>
    </li>
  );
}
