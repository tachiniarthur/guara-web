import type { ReactNode } from "react";

import { GuaraAvatar } from "@/components/ui/guara-avatar";
import { guara } from "@/lib/guara";
import { cn } from "@/lib/utils";

/** Marcador de data/assunto no meio da conversa. */
export function ChatDateChip({
  children,
  isSmall = false,
}: {
  children: ReactNode;
  /** 12px (páginas de conversa). */
  isSmall?: boolean;
}) {
  return (
    <p
      className={cn(
        "mx-auto my-0 rounded-full bg-shade px-3.5 py-1 text-caption",
        isSmall ? "text-12" : "text-13",
      )}
    >
      {children}
    </p>
  );
}

/** Pergunta da pessoa: bolha amarela à direita (menor nas páginas de conversa). */
export function QuestionBubble({
  children,
  isCompact = false,
}: {
  children: ReactNode;
  isCompact?: boolean;
}) {
  return (
    <div className="flex animate-fade-up justify-end">
      <p
        className={cn(
          "m-0 rounded-[1.25rem_1.25rem_0.375rem_1.25rem] bg-tucano leading-normal font-medium break-words whitespace-pre-wrap text-canvas",
          isCompact
            ? "max-w-[21.75rem] px-3.5 py-2.5 text-15"
            : "max-w-[20.625rem] px-4 py-3 text-16",
        )}
      >
        {children}
      </p>
    </div>
  );
}

/** Resposta do Guará no painel: retrato, nome e bolha. */
export function GuaraBubble({ children }: { children: ReactNode }) {
  return (
    <article className="flex animate-fade-up items-start gap-3">
      <GuaraAvatar size={48} />
      <div className="flex min-w-0 grow flex-col gap-2">
        <strong className="text-15">{guara.name}</strong>
        <div className="flex flex-col gap-2.5 rounded-[0.375rem_1.25rem_1.25rem_1.25rem] bg-shade px-4 py-3.5">
          {children}
        </div>
      </div>
    </article>
  );
}

/** Resposta do Guará sem bolha: retrato pequeno, nome e o conteúdo logo abaixo. */
export function GuaraReply({ children }: { children: ReactNode }) {
  return (
    <article className="flex animate-fade-up flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <GuaraAvatar size={28} variant="ring" />
        <span className="text-14 font-bold">{guara.name}</span>
      </div>
      {children}
    </article>
  );
}
