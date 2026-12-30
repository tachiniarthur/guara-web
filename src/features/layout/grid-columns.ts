import { cn } from "@/lib/utils";

import { type BlockDef, tabletHalf } from "./model";

/**
 * Colunas no desktop (1 a 12) e no tablet (metade ou tudo, ver `tabletHalf`). Classes escritas
 * por extenso: o Tailwind não enxerga classes montadas. Celular: sempre a largura toda.
 */
const DESK = [
  "",
  "@desk:col-span-1",
  "@desk:col-span-2",
  "@desk:col-span-3",
  "@desk:col-span-4",
  "@desk:col-span-5",
  "@desk:col-span-6",
  "@desk:col-span-7",
  "@desk:col-span-8",
  "@desk:col-span-9",
  "@desk:col-span-10",
  "@desk:col-span-11",
  "@desk:col-span-12",
] as const;
/** As classes de coluna de um bloco em cada arranjo. */
export const spanOf = (def: BlockDef, columns: number): string =>
  cn("col-span-12", tabletHalf(def, columns) && "@tab:col-span-6", DESK[columns]);

/** Arranjo em uso agora (o da página, pelas mesmas medidas dos `@tab`/`@desk` do CSS). */
export type GridMode = "phone" | "tablet" | "desk";
export function getGridMode(grid: HTMLElement): GridMode {
  const page = grid.parentElement?.closest<HTMLElement>(".\\@container") ?? grid;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const width = page.getBoundingClientRect().width;
  // Sem medida (fora da tela, testes): o arranjo mais completo.
  if (width === 0 || width >= 68.75 * rem) return "desk";
  return width >= 37.5 * rem ? "tablet" : "phone";
}
