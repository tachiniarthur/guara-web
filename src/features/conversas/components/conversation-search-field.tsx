import type { ComponentProps } from "react";

import { SearchField } from "@/components/ui/search-field";

/** O mesmo teto da API. */
const SEARCH_MAX_LENGTH = 200;

/** Busca nas conversas. */
export function ConversationSearchField(
  props: Omit<ComponentProps<typeof SearchField>, "label" | "maxLength">,
) {
  return <SearchField label="Buscar conversas" maxLength={SEARCH_MAX_LENGTH} {...props} />;
}
