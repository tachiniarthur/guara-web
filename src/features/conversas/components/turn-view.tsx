"use client";

import { guara } from "@/lib/guara";

import { dropTurn, type ChatTurn } from "../chat-turns";
import { Answer, LookupLine, Question, type ThreadVariant } from "./message-view";
import { RichText } from "./rich-text";
import { TurnFailure } from "./turn-failure";

/** Cursor piscando no fim da resposta que ainda está sendo escrita. */
function TypingCursor() {
  return (
    <span
      aria-hidden="true"
      className="ml-0.5 inline-block h-4.5 w-[0.5625rem] animate-pulse rounded-[2px] bg-tucano align-[-3px]"
    />
  );
}

/** "O Lobo Guará está escrevendo…" com três pontos. */
function TypingIndicator() {
  return (
    <div role="status" className="flex items-center gap-2 text-12 text-caption">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-mist" />
      <span aria-hidden="true" className="size-1.5 rounded-full bg-caption" />
      <span aria-hidden="true" className="size-1.5 rounded-full bg-line-strong" />
      {`O ${guara.name} está escrevendo…`}
    </div>
  );
}

/** A pergunta que acabou de sair e a resposta chegando (ou o motivo de não ter chegado). */
export function TurnView({
  turn,
  turnKey,
  variant,
  onRetry,
}: {
  turn: ChatTurn;
  turnKey: string;
  variant: ThreadVariant;
  /** Manda a mesma pergunta de novo. */
  onRetry: (question: string) => void;
}) {
  if (turn.phase === "failed") {
    return (
      <TurnFailure
        turn={turn}
        variant={variant}
        onRetry={() => onRetry(turn.question)}
        onDiscard={() => dropTurn(turnKey)}
      />
    );
  }
  return (
    <>
      <Question text={turn.question} variant={variant} />
      <Answer variant={variant}>
        {turn.reply ? (
          <RichText
            text={turn.reply}
            className="text-16 leading-[1.6]"
            trailing={turn.phase === "settling" ? undefined : <TypingCursor />}
          />
        ) : (
          <>
            {turn.lookup && <LookupLine label={turn.lookup} isRunning />}
            <TypingIndicator />
          </>
        )}
      </Answer>
    </>
  );
}
