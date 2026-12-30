import type { HistoryRange } from "./asset-screen";

export const DEFAULT_HISTORY_RANGE: HistoryRange = "1y";

export const HISTORY_RANGE_OPTIONS: { value: HistoryRange; label: string; ariaLabel: string }[] = [
  { value: "1mo", label: "1m", ariaLabel: "1 mês" },
  { value: "3mo", label: "3m", ariaLabel: "3 meses" },
  { value: "6mo", label: "6m", ariaLabel: "6 meses" },
  { value: "1y", label: "1a", ariaLabel: "1 ano" },
  { value: "5y", label: "5a", ariaLabel: "5 anos" },
];
