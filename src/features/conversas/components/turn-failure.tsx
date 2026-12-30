import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { isPlanLimitError } from "@/lib/api";
import { cn } from "@/lib/utils";

import type { ChatTurn } from "../chat-turns";
import { Answer, Question, type ThreadVariant } from "./message-view";
import { RichText } from "./rich-text";

const UNKNOWN_REASON = "Não foi possível enviar a pergunta.";

/** A pergunta que não saiu: bolha tracejada. */
function UnsentQuestion({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p className="m-0 max-w-[21.75rem] rounded-[1.25rem_1.25rem_0.375rem_1.25rem] border-[1.5px] border-dashed border-urucum bg-transparent px-3.5 py-2.5 text-15 leading-normal font-medium break-words whitespace-pre-wrap">
        {text}
      </p>
    </div>
  );
}

/**
 * Pergunta que não saiu (sem internet, limite do plano, outra resposta em andamento) ou que ficou
 * sem resposta (falha no meio): o que aconteceu, o motivo e o que dá para fazer.
 */
export function TurnFailure({
  turn,
  variant,
  onRetry,
  onDiscard,
}: {
  turn: ChatTurn;
  variant: ThreadVariant;
  onRetry: () => void;
  onDiscard: () => void;
}) {
  const { question, reply, error, isQuestionSaved } = turn;
  const isPlanLimit = isPlanLimitError(error);
  const isOffline = error?.code === "network";
  return (
    <>
      {isQuestionSaved ? (
        <Question text={question} variant={variant} />
      ) : (
        <UnsentQuestion text={question} />
      )}
      {reply && (
        <Answer variant={variant}>
          <RichText text={reply} className="text-16 leading-[1.6]" />
        </Answer>
      )}
      <div
        role="alert"
        className={cn(
          "flex flex-wrap items-center gap-2.5 text-13",
          !isQuestionSaved && "-mt-2 justify-end",
        )}
      >
        <span className="inline-flex items-center gap-1.5 font-bold text-urucum">
          <Icon name="alert-triangle" size={16} />
          {isQuestionSaved ? "A resposta não chegou" : "Não enviada"}
        </span>
        {!isPlanLimit && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line-strong bg-card px-3.5 text-13 font-bold text-sand"
          >
            <Icon name="retry" size={16} />
            {isQuestionSaved ? "Perguntar de novo" : "Tentar de novo"}
          </button>
        )}
        <button
          type="button"
          onClick={onDiscard}
          className="h-9 border-none bg-transparent px-2 text-13 text-mist underline"
        >
          {isQuestionSaved ? "Fechar aviso" : "Apagar"}
        </button>
      </div>
      <div className="flex flex-col gap-2 rounded-[0.875rem] bg-tucano-bg px-3.5 py-3 text-13 leading-normal">
        <div className="flex items-start gap-2.5">
          <span className="mt-px text-tucano">
            <Icon name={isOffline ? "wifi-off" : "alert-triangle"} size={16} />
          </span>
          <span>{error?.message ?? UNKNOWN_REASON}</span>
        </div>
        {isPlanLimit && (
          <ButtonLink href="/perfil/planos" variant="primary" size="sm" className="self-start">
            <span>Ver planos</span>
          </ButtonLink>
        )}
      </div>
    </>
  );
}
