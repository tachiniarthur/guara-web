import type { ComponentProps } from "react";

import { Icon, type IconName } from "@/components/ui/icon";
import { Panel } from "@/components/ui/panel";
import { TextParts, type TextPart } from "@/components/ui/text-parts";
import { cn } from "@/lib/utils";

/** A cor de cada simulação: do gráfico, dos marcos e dos rendimentos. */
export type SimulatorAccent = "arara" | "folha";

/** Card das telas do Simulador: 16px entre os blocos. */
export function SimulatorPanel({ className, ...props }: ComponentProps<"section">) {
  return <Panel className={cn("gap-4", className)} {...props} />;
}

/** Bloco de destaque com ícone, sobre fundo rebaixado. */
export function TipBlock({
  icon,
  iconColor,
  parts,
}: {
  icon: IconName;
  iconColor: string;
  parts: TextPart[];
}) {
  return (
    <div className="flex gap-2.5 rounded-tile bg-field px-4 py-3.5 text-14 leading-[1.55]">
      <span className="mt-0.5" style={{ color: iconColor }}>
        <Icon name={icon} size={18} />
      </span>
      <span>
        <TextParts parts={parts} />
      </span>
    </div>
  );
}
