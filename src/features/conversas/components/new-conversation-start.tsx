"use client";

import { UserGreeting } from "@/components/layout/user-text";
import { GuaraAvatar } from "@/components/ui/guara-avatar";
import { guara } from "@/lib/guara";
import { cn } from "@/lib/utils";

type Starter = {
  topic: string;
  question: string;
  /** Onde a sugestão aparece quando não é em toda largura. */
  className?: string;
};

const FROM_TABLET = "hidden @tab:flex";
const FROM_CHAT_DRAWER = "hidden @chat:flex";

const COMPACT_STARTERS: Starter[] = [
  { topic: "Gastos", question: "Quanto gastei com comida este mês?" },
  { topic: "Investimentos", question: "Minha carteira está no meu perfil?" },
  {
    topic: "Alertas de preço",
    question: "Quais alertas de preço eu tenho?",
    className: FROM_CHAT_DRAWER,
  },
];

const STARTERS: Starter[] = [
  { topic: "Gastos", question: "Quanto gastei com comida este mês?" },
  { topic: "Investimentos", question: "Minha carteira está no meu perfil?" },
  { topic: "Alertas de preço", question: "Quais alertas de preço eu tenho?" },
  { topic: "Metas", question: "Quanto falta para as minhas metas?" },
  {
    topic: "Fora do padrão",
    question: "Teve alguma compra fora do padrão?",
    className: FROM_TABLET,
  },
];

/** Conversa nova: a apresentação do Guará e perguntas para começar. */
export function NewConversationStart({
  isCompact = false,
  onAsk,
}: {
  /** Painel compacto: duas sugestões e sem a nota no celular; três e a nota na gaveta do tablet. */
  isCompact?: boolean;
  /** Manda a pergunta escolhida (começa a conversa). */
  onAsk: (question: string) => void;
}) {
  return (
    <div className="mt-auto flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <GuaraAvatar size={28} variant="ring" />
          <span className="text-14 font-bold">{guara.name}</span>
          <span className="text-12 text-caption">· Chat</span>
        </div>
        <p className="m-0 text-15 leading-[1.6] max-lg:@chat:text-16">
          <UserGreeting text="Oi" />! Eu sou o {guara.name}. Pergunte qualquer coisa sobre seu
          dinheiro: gastos, investimentos, metas, alertas ou simulações.
        </p>
      </div>
      <span className="text-13 font-bold text-mist">Comece por aqui</span>
      <div className="grid grid-cols-1 gap-2 @tab:grid-cols-2">
        {(isCompact ? COMPACT_STARTERS : STARTERS).map(({ topic, question, className }) => (
          <button
            key={question}
            type="button"
            onClick={() => onAsk(question)}
            className={cn(
              "flex min-h-13 items-center gap-2.5 rounded-tile border border-line-strong bg-card px-3.5 py-3 text-left text-14 leading-[1.4] text-sand hover:bg-shade",
              className,
            )}
          >
            <GuaraAvatar size={28} variant="ring" />
            <span className="flex min-w-0 flex-col">
              <span className="text-12 text-caption">{topic}</span>
              <span className="font-semibold">{question}</span>
            </span>
          </button>
        ))}
      </div>
      <p
        className={cn("m-0 text-12 leading-[1.55] text-caption", isCompact && "hidden @chat:block")}
      >
        Eu consulto seus dados do Guará para responder e nunca invento números.
      </p>
    </div>
  );
}
