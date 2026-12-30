import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/** Aviso em bloco tingido (atenção) com ícone. */
export function WarningBlock({
  icon,
  children,
  className,
}: {
  icon: IconName;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-[0.875rem] bg-tucano-bg px-3.5 py-3 text-13 leading-normal text-sand",
        className,
      )}
    >
      <span className="mt-px text-tucano">
        <Icon name={icon} size={16} />
      </span>
      <span>{children}</span>
    </div>
  );
}
