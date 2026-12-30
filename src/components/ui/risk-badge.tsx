import type { InvestmentsScreenDtoOutput } from "@/lib/api-contract/types.gen";
import { cn } from "@/lib/utils";

export type RiskLevel =
  InvestmentsScreenDtoOutput["positions"]["classes"][number]["positions"][number]["risk"];

const RISK_STYLES: Record<RiskLevel, { surface: string; dot: string }> = {
  low: { surface: "bg-folha-bg text-folha", dot: "bg-folha" },
  medium: { surface: "bg-tucano-bg text-tucano", dot: "bg-tucano" },
  high: { surface: "bg-urucum-bg text-urucum", dot: "bg-urucum" },
};

export const RISK_HINT =
  "Risco padrão do tipo de investimento. Dá para ajustar na lista de posições ou na página do ativo.";

/** Fundo e texto de um selo de risco. */
export function riskSurfaceClass(risk: RiskLevel): string {
  return RISK_STYLES[risk].surface;
}

/** Selo de risco de um ativo (só leitura). */
export function RiskBadge({ risk, label }: { risk: RiskLevel; label: string }) {
  return (
    <span
      title={RISK_HINT}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-13 font-bold",
        riskSurfaceClass(risk),
      )}
    >
      <span
        aria-hidden="true"
        className={cn("size-[0.4375rem] rounded-full", RISK_STYLES[risk].dot)}
      />
      {label}
    </span>
  );
}
