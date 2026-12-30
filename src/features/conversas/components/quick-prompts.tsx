"use client";

import { cn } from "@/lib/utils";

import { useChatTurn } from "../chat-turns";

/** Perguntas rápidas acima do campo (gerais: valem para qualquer conta). */
const QUICK_PROMPTS = ["Resumo da semana", "Gastos pequenos do mês", "Como está meu saldo?"];

/** Sugestões que já mandam a pergunta (paradas enquanto a resposta chega). */
export function QuickPrompts({
  conversationId,
  onAsk,
  className,
}: {
  conversationId: string;
  onAsk: (question: string) => void;
  className?: string;
}) {
  const { isBusy } = useChatTurn(conversationId);
  return (
    <div
      role="group"
      aria-label="Sugestões"
      className={cn("scrollbar-none flex gap-2 overflow-x-auto", className)}
    >
      {QUICK_PROMPTS.map((prompt) => (
        <button
          key={prompt}
          type="button"
          disabled={isBusy}
          onClick={() => onAsk(prompt)}
          className="h-10 shrink-0 rounded-full border border-line-strong bg-transparent px-4 text-14 whitespace-nowrap text-sand hover:bg-shade disabled:opacity-60"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
