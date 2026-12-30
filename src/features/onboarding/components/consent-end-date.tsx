"use client";

import { addMonths } from "date-fns";

import { useHydrated } from "@/hooks/use-hydrated";
import { EMPTY_VALUE, formatDate } from "@/lib/format";

/** Prazo da autorização no Open Finance. */
const CONSENT_MONTHS = 12;

/** Até quando vale uma autorização dada hoje; a página é gerada no build, então só o navegador sabe. */
export function ConsentEndDate() {
  return useHydrated() ? formatDate(addMonths(new Date(), CONSENT_MONTHS)) : EMPTY_VALUE;
}
