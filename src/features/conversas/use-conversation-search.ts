"use client";

import { useState } from "react";

import { useDebouncedValue } from "@/hooks/use-debounced-value";

/** Texto da busca nas conversas; `query` só muda quando a pessoa para de digitar. */
export function useConversationSearch() {
  const [text, setText] = useState("");
  return { text, setText, query: useDebouncedValue(text) };
}
