import { useState } from "react";

import { EMPTY_PERFORMANCE } from "./investments-placeholders";
import {
  DEFAULT_PERFORMANCE_PERIOD,
  usePerformance,
  type PerformancePeriod,
  type PerformanceView,
} from "./investments-screen";
import { performanceTitle } from "./performance-periods";

/** O período escolhido (um só para celular, tablet e desktop) e a rentabilidade dele. */
export type PerformanceState = {
  period: PerformancePeriod;
  setPeriod: (period: PerformancePeriod) => void;
  /** O que o gráfico mostra: enquanto o período novo carrega, ainda é o anterior. */
  view: PerformanceView;
  isLoading: boolean;
  hasFailed: boolean;
  retry: () => void;
};

export function usePerformanceState({ enabled }: { enabled: boolean }): PerformanceState {
  const [period, setPeriod] = useState(DEFAULT_PERFORMANCE_PERIOD);
  const query = usePerformance(period, { enabled });
  const { data, isPending, isPlaceholderData, isLoadingError, refetch } = query;
  return {
    period,
    setPeriod,
    view: data ?? { ...EMPTY_PERFORMANCE, period, title: performanceTitle(period) },
    isLoading: isPending || isPlaceholderData,
    hasFailed: isLoadingError,
    retry: () => void refetch(),
  };
}
