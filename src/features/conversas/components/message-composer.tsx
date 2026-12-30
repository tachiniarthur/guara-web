"use client";

import { useId, useState, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

import { stopReply, useChatTurn } from "../chat-turns";

/** O mesmo teto da API. */
const MESSAGE_MAX_LENGTH = 4_000;
/** Telas compactas (< 600 px). */
const COMPACT_SCREEN = "(max-width: 37.4375rem)";

type MessageComposerProps = {
  /** Conversa que recebe as mensagens; `null` = conversa nova. */
  conversationId: string | null;
  /** Manda o texto; `false` se não foi aceito (o texto continua no campo). */
  onAsk: (question: string) => boolean;
  placeholder: string;
  /** Texto do campo nas telas compactas. */
  compactPlaceholder?: string;
  /** Valor inicial do campo. */
  defaultValue?: string;
  /** Acima do campo (ex.: sugestões rápidas). */
  header?: ReactNode;
  /** Abaixo do campo (ex.: aviso ou atalhos de teclado). */
  footer?: ReactNode;
  className?: string;
};

/**
 * Campo de mensagem em pílula. Enter envia e Shift+Enter quebra a linha; enquanto a resposta
 * chega, o envio vira "Parar a resposta".
 */
export function MessageComposer({
  conversationId,
  onAsk,
  placeholder,
  compactPlaceholder = placeholder,
  defaultValue = "",
  header,
  footer,
  className,
}: MessageComposerProps) {
  const inputId = useId();
  const isCompact = useMediaQuery(COMPACT_SCREEN);
  const [text, setText] = useState(defaultValue);
  const { turn, isBusy } = useChatTurn(conversationId);

  function submit() {
    if (onAsk(text)) setText("");
  }

  return (
    <div className={cn("relative flex flex-col gap-2", className)}>
      {header}
      <form
        className="m-0 flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          Mensagem
        </label>
        <div className="flex min-h-14 items-end gap-0.5 rounded-[1.75rem] border border-line-strong bg-field p-1.5 pl-4">
          <textarea
            id={inputId}
            rows={1}
            value={text}
            maxLength={MESSAGE_MAX_LENGTH}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                submit();
              }
            }}
            placeholder={isCompact ? compactPlaceholder : placeholder}
            className="field-sizing-content max-h-40 min-h-11 min-w-0 grow resize-none self-center border-none bg-transparent py-2.5 text-15 leading-normal text-sand outline-none"
          />
          {isBusy ? (
            <button
              type="button"
              aria-label="Parar a resposta"
              disabled={turn?.phase !== "streaming" || conversationId === null}
              onClick={() => conversationId && stopReply(conversationId)}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line-strong bg-shade text-sand disabled:opacity-60"
            >
              <Icon name="stop" size={18} />
            </button>
          ) : (
            <button
              type="submit"
              aria-label="Enviar mensagem"
              disabled={!text.trim()}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border-none bg-tucano text-canvas disabled:opacity-60"
            >
              <Icon name="arrow-right" />
            </button>
          )}
        </div>
      </form>
      {footer}
    </div>
  );
}
