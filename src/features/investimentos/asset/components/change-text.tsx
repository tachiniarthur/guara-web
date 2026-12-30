import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

import { directionTextClass } from "../../components/position-parts";
import type { PercentChange } from "../asset-screen";

/** Variação com seta (verde na alta, urucum na queda); sem valor, só o travessão. */
export function ChangeText({
  change: { formatted, direction },
  className,
}: {
  change: PercentChange;
  className?: string;
}) {
  if (direction === null) return <span className={cn("text-caption", className)}>{formatted}</span>;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-bold tabular-nums",
        directionTextClass(direction),
        className,
      )}
    >
      <Icon name={direction === "up" ? "arrow-up" : "arrow-down"} size={14} />
      {formatted}
    </span>
  );
}
