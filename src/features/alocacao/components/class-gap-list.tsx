import { ColorSwatch } from "@/components/ui/color-swatch";
import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";
import { cn } from "@/lib/utils";

import type { AllocationClass } from "../allocation-screen";
import { statusTextClass } from "./allocation-status";

/** "Quanto falta para o alvo", em reais: embaixo do nome ("stacked") ou à direita ("side"). */
export function ClassGapList({
  classes,
  layout,
}: {
  classes: AllocationClass[];
  layout: "stacked" | "side";
}) {
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {classes.map(({ assetClass, label, status, value, targetValue, gapLabel }) => (
        <li key={assetClass} className="flex items-center gap-3 border-b border-line py-3">
          <ColorSwatch color={ASSET_CLASS_COLORS[assetClass]} />
          <span className="flex min-w-0 grow flex-col leading-[1.35]">
            <span className="font-semibold">{label}</span>
            <span className="text-12 text-caption">
              {layout === "stacked" && (
                <strong className={cn("block text-13", statusTextClass(status))}>{gapLabel}</strong>
              )}
              {`hoje ${value.formatted} · alvo ${targetValue?.formatted}`}
            </span>
          </span>
          {layout === "side" && (
            <span
              className={cn(
                "shrink-0 leading-[1.35] font-bold whitespace-nowrap tabular-nums",
                statusTextClass(status),
              )}
            >
              {gapLabel}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** As mensagens neutras da API, classe por classe (o que está acima, abaixo ou no alvo). */
export function ClassMessages({ classes }: { classes: AllocationClass[] }) {
  const withMessage = classes.filter(({ message }) => message);
  if (withMessage.length === 0) return null;
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {withMessage.map(({ assetClass, message }) => (
        <li key={assetClass} className="flex items-start gap-2.5 text-14 leading-[1.5] text-mist">
          <span className="mt-1.5">
            <ColorSwatch color={ASSET_CLASS_COLORS[assetClass]} />
          </span>
          {message}
        </li>
      ))}
    </ul>
  );
}
