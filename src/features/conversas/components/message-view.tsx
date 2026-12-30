import { memo, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";

import type { ChatBlock, ChatMessage } from "../api";
import { GuaraBubble, GuaraReply, QuestionBubble } from "./message-bubbles";
import { RichText } from "./rich-text";

/** "panel": bolhas do painel de conversa; "page": conversa em tela cheia. */
export type ThreadVariant = "panel" | "page";

/** Uma consulta do Guará ("Consultou suas metas"), discreta entre os textos. */
export function LookupLine({ label, isRunning = false }: { label: string; isRunning?: boolean }) {
  return (
    <p className="m-0 flex items-center gap-1.5 text-12 text-caption">
      <Icon name="search" size={14} />
      {isRunning ? `Consultando ${label}…` : `Consultou ${label}`}
    </p>
  );
}

export function Question({ text, variant }: { text: string; variant: ThreadVariant }) {
  return <QuestionBubble isCompact={variant === "page"}>{text}</QuestionBubble>;
}

export function Answer({ children, variant }: { children: ReactNode; variant: ThreadVariant }) {
  return variant === "panel" ? (
    <GuaraBubble>{children}</GuaraBubble>
  ) : (
    <GuaraReply>{children}</GuaraReply>
  );
}

function AnswerBlock({ block, variant }: { block: ChatBlock; variant: ThreadVariant }) {
  if (block.type === "text") {
    return (
      <RichText
        text={block.text}
        className={variant === "panel" ? "text-16 leading-[1.55]" : "text-16 leading-[1.6]"}
      />
    );
  }
  if (block.type === "tool_call") return <LookupLine label={block.label} />;
  return (
    <Note icon="alert-triangle" tone="warning" className="text-14">
      {block.text}
    </Note>
  );
}

/**
 * Uma mensagem gravada: a pergunta da pessoa ou a resposta do Guará. Memorizada: a conversa
 * redesenha a cada pedaço da resposta que chega, e as anteriores não mudam.
 */
export const MessageView = memo(function MessageView({
  message,
  variant,
}: {
  message: ChatMessage;
  variant: ThreadVariant;
}) {
  if (message.role === "user") return <Question text={message.text} variant={variant} />;
  return (
    <Answer variant={variant}>
      {message.blocks.map((block, index) => (
        <AnswerBlock key={index} block={block} variant={variant} />
      ))}
    </Answer>
  );
});
