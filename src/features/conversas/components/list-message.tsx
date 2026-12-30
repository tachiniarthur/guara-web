import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import type { ConversationListSize } from "./conversation-item";

/** Uma linha no lugar da lista: carregando, vazia ou com erro (com "Tentar de novo"). */
export function ListMessage({
  size,
  children,
  onRetry,
}: {
  size: ConversationListSize;
  children: ReactNode;
  onRetry?: () => void;
}) {
  return (
    <p className={cn("m-0 px-2.5 py-2 text-caption", size === "lg" ? "text-14" : "text-13")}>
      {children}
      {onRetry && (
        <>
          {" "}
          <button
            type="button"
            onClick={onRetry}
            className="border-none bg-transparent p-0 font-bold text-sand underline"
          >
            Tentar de novo
          </button>
        </>
      )}
    </p>
  );
}
