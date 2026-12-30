"use client";

import { IconButtonLink } from "@/components/ui/icon-button";

import { useConversationSearch } from "../use-conversation-search";
import { ConversationList } from "./conversation-list";
import { ConversationSearchField } from "./conversation-search-field";

/** Lista de conversas à esquerda da conversa em tela cheia (desktop). */
export function ConversationsColumn({ currentId }: { currentId: string | null }) {
  const search = useConversationSearch();
  return (
    <section
      aria-label="Lista de conversas"
      className="scrollbar-none hidden h-dvh w-[18.75rem] shrink-0 flex-col gap-3.5 overflow-y-auto border-r border-line bg-card px-3.5 py-6 @desk:flex"
    >
      <div className="flex items-center justify-between px-1.5">
        <h2 className="m-0 font-display text-22 font-bold tracking-[-0.01em]">Conversas</h2>
        <IconButtonLink
          href="/conversas"
          icon="plus"
          label="Nova conversa"
          variant="forest"
          size="sm"
        />
      </div>
      <ConversationSearchField value={search.text} onValueChange={search.setText} />
      <div className="flex flex-col gap-1">
        <ConversationList currentId={currentId} query={search.query} headingClassName="mt-2 mb-2" />
      </div>
    </section>
  );
}
