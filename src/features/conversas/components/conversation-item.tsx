import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** "lg": itens de 60px com 15/13 (histórico do Início). */
export type ConversationListSize = "md" | "lg";

/**
 * Uma conversa do histórico ou da busca: título e quando foi. Botão que abre no painel (`onSelect`)
 * ou link para a página da conversa.
 */
export function ConversationItem({
  id,
  title,
  time,
  isCurrent,
  size,
  onSelect,
  children,
}: {
  id: string;
  title: string;
  /** "14:32", "ontem" ou "3 out". */
  time: string;
  isCurrent: boolean;
  size: ConversationListSize;
  onSelect?: (id: string) => void;
  /** Abaixo do título (o trecho achado na busca). */
  children?: ReactNode;
}) {
  const className = cn(
    // O mesmo retorno dos itens do menu lateral: fundo, deslize de 2px e aperto ao tocar.
    "flex w-full flex-col gap-0.5 rounded-full border-none px-3.5 py-2 text-left text-sand no-underline transition-[color,background-color,translate] duration-200 hover:translate-x-0.5 hover:bg-shade active:scale-[0.98]",
    size === "lg" ? "min-h-15" : "min-h-13",
    isCurrent ? "bg-shade" : "bg-transparent",
  );
  const content = (
    <>
      <span className="flex items-baseline gap-2">
        <span
          className={cn(
            "min-w-0 grow truncate",
            size === "lg" ? "text-15" : "text-14",
            isCurrent ? "font-bold" : "font-medium",
          )}
        >
          {title}
        </span>
        <span className={cn("shrink-0 text-caption", size === "lg" ? "text-13" : "text-12")}>
          {time}
        </span>
      </span>
      {children}
    </>
  );
  const current = isCurrent ? "true" : undefined;
  return (
    <li>
      {onSelect ? (
        <button
          type="button"
          aria-current={current}
          onClick={() => onSelect(id)}
          className={className}
        >
          {content}
        </button>
      ) : (
        <Link href={`/conversas/${id}`} aria-current={current} className={className}>
          {content}
        </Link>
      )}
    </li>
  );
}
