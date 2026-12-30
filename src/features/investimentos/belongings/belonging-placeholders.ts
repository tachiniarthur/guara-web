import { EMPTY_VALUE, NO_AMOUNT } from "@/lib/format";

import type { BelongingPreview, BelongingView } from "./belongings-screen";

/** Carregando: a forma do bem com "—" (os cards guardam o lugar). */
export const PLACEHOLDER_BELONGING: BelongingView = {
  id: "",
  kind: "real_estate",
  name: EMPTY_VALUE,
  caption: EMPTY_VALUE,
  value: NO_AMOUNT,
  valuedLabel: EMPTY_VALUE,
  net: NO_AMOUNT,
  netWorthShareLabel: EMPTY_VALUE,
  financing: null,
  form: { name: "", valueCents: 0, valueDate: "", debtCents: null },
};

export const EMPTY_PREVIEW: BelongingPreview = {
  netWorthToday: NO_AMOUNT,
  netWorthAfter: NO_AMOUNT,
  addedLabel: EMPTY_VALUE,
  net: NO_AMOUNT,
};
