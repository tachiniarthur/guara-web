import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { ClassComparison } from "../allocation-screen";
import { statusTextClass } from "./allocation-status";

/** Barra da carteira (preenchida) com a marca branca do alvo do perfil. */
export function TargetBar({
  comparison: { assetClass, current, target },
  scale,
}: {
  comparison: ClassComparison;
  /** Porcentagem que ocupa a barra inteira. */
  scale: number;
}) {
  const widthOf = (percent: number | null) => barWidth(((percent ?? 0) / scale) * 100);
  return (
    <div aria-hidden="true" className="relative h-2 rounded-[4px] bg-shade">
      <div
        className="h-2 origin-left animate-grow-x rounded-[4px]"
        style={{ width: widthOf(current.value), background: ASSET_CLASS_COLORS[assetClass] }}
      />
      {/* Sem perfil, só a barra (sem a marca do alvo). */}
      {target && (
        <span
          className="absolute -top-1 h-4 w-0.5 rounded-[1px] bg-sand"
          style={{ left: `calc(${widthOf(target.value)} - 1px)` }}
        />
      )}
    </div>
  );
}

/** "alvo 48% · atual 46% · −2 p.p."; sem perfil, só o atual. */
export function TargetNumbers({
  comparison: { current, target, status, differenceLabel },
}: {
  comparison: ClassComparison;
}) {
  return (
    <span className="flex items-baseline gap-3 text-13 whitespace-nowrap tabular-nums">
      {target && (
        <span className="text-caption">
          alvo <strong className="text-sand">{target.formatted}</strong>
        </span>
      )}
      <span className="text-caption">
        atual <strong className="text-sand">{current.formatted}</strong>
      </span>
      {target && (
        <strong className={cn("min-w-[4.375rem] text-right", statusTextClass(status))}>
          {differenceLabel}
        </strong>
      )}
    </span>
  );
}
