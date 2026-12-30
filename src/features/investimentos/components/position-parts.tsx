import Link from "next/link";

import { BankMark } from "@/components/ui/bank-mark";
import { Icon } from "@/components/ui/icon";
import { RISK_HINT, riskSurfaceClass } from "@/components/ui/risk-badge";
import { cn } from "@/lib/utils";

import type { PositionItem } from "../investments-screen";

type Direction = PositionItem["returnRate"]["direction"];

/** Ganho em verde, perda em urucum e "sem valor" apagado. */
export function directionTextClass(direction: Direction): string {
  if (direction === null) return "text-caption";
  return direction === "up" ? "text-folha" : "text-urucum";
}

/** Selo de risco compacto das listas de posições: leva ao diálogo "Ajustar risco". */
export function RiskPill({
  position: { id, name, risk, riskLabel },
  className,
}: {
  position: PositionItem;
  className?: string;
}) {
  return (
    <Link
      href={`/investimentos/posicoes?risco=${id}`}
      scroll={false}
      aria-label={`Risco ${riskLabel}. Ajustar risco de ${name}`}
      title={RISK_HINT}
      className={cn(
        "inline-flex h-6.5 items-center gap-1 rounded-full px-2 text-12 font-bold no-underline",
        riskSurfaceClass(risk),
        className,
      )}
    >
      {riskLabel}
      <Icon name="chevron-down" size={12} strokeWidth={2} />
    </Link>
  );
}

/** De onde vem a posição: Open Finance ou cadastro manual. */
export function OriginInfo({
  position: { origin, originLabel, originDetail },
}: {
  position: PositionItem;
}) {
  return (
    <span className="inline-flex items-start gap-1.5 text-13 leading-[1.35] text-soft">
      {origin === "open_finance" ? (
        <BankMark bank={originLabel} size={16} className="mt-px" />
      ) : (
        <span className="mt-0.5">
          <Icon name="user" size={14} />
        </span>
      )}
      <span className="flex flex-col whitespace-nowrap">
        {originLabel}
        {originDetail && <span className="text-12 text-mist">{originDetail}</span>}
      </span>
    </span>
  );
}

/** Rentabilidade sobre o custo com seta (▲ verde / ▼ urucum); sem ela, só o travessão. */
export function ReturnChange({
  change: { formatted, direction },
  className,
  arrowClassName = "text-11",
}: {
  change: PositionItem["returnRate"];
  className?: string;
  arrowClassName?: string;
}) {
  return (
    <span
      className={cn(
        "font-bold whitespace-nowrap tabular-nums",
        directionTextClass(direction),
        className,
      )}
    >
      {direction && (
        <span aria-hidden="true" className={arrowClassName}>
          {direction === "up" ? "▲ " : "▼ "}
        </span>
      )}
      {formatted}
    </span>
  );
}
