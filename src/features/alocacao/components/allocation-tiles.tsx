import { Panel } from "@/components/ui/panel";
import { EMPTY_VALUE } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { AllocationView } from "../allocation-screen";

/** Quatro números do topo da Alocação (tablet e desktop). */
export function AllocationTiles({
  allocation: { profile, total, assetCountLabel, offTarget },
  large,
}: {
  allocation: AllocationView;
  large?: boolean;
}) {
  const tiles = [
    {
      label: "Seu perfil",
      value: profile?.label ?? EMPTY_VALUE,
      hint: profile ? `definido em ${profile.answeredLabel}` : "ainda não respondido",
      tone: "text-sand",
    },
    {
      label: "Na alocação",
      value: total.formatted,
      hint: `${assetCountLabel} · sem os bens`,
      tone: "text-sand",
    },
    {
      label: "Fora do alvo",
      value: profile ? offTarget.countLabel : EMPTY_VALUE,
      hint: offTarget.hint,
      tone: "text-tucano",
    },
    {
      label: "Maior diferença",
      value: offTarget.biggest?.differenceLabel ?? EMPTY_VALUE,
      hint: offTarget.biggest?.label ?? "nenhuma classe fora do alvo",
      tone: "text-urucum",
    },
  ];
  return (
    <div className={cn("grid grid-cols-4 items-stretch", large ? "gap-5" : "gap-3")}>
      {tiles.map((tile) => (
        <Panel key={tile.label} className={cn("gap-1.5", large ? "p-5.5" : "p-4")}>
          <span className="text-14 text-mist">{tile.label}</span>
          <span
            className={cn(
              "font-display leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums",
              large ? "text-26" : "text-20",
              tile.tone,
            )}
          >
            {tile.value}
          </span>
          <span className="text-13 text-caption">{tile.hint}</span>
        </Panel>
      ))}
    </div>
  );
}
