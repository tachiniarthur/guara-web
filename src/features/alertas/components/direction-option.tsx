import type { ComponentProps } from "react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

import type { AlertDirection } from "../price-alert-input";

/** Compra (avisa na queda) ou venda (avisa na alta) de um alerta de preço. */
export function DirectionOption({
  direction,
  isSelected,
  ...inputProps
}: {
  direction: AlertDirection;
  isSelected: boolean;
} & Pick<ComponentProps<"input">, "checked" | "defaultChecked" | "onChange">) {
  const isSell = direction === "sell";
  const id = `tipo-${direction}`;
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-16 items-center gap-3 rounded-bubble px-3.5 py-2.5 @desk:min-h-20",
        isSelected ? "border-2 border-urucum bg-urucum-bg" : "border border-line-strong bg-field",
      )}
    >
      <input
        id={id}
        type="radio"
        name="tipo-alerta"
        className={cn(
          "m-0 size-5.5 shrink-0 @desk:size-6",
          isSell ? "accent-tucano" : "accent-folha",
        )}
        {...inputProps}
      />
      <span className="flex grow flex-col leading-[1.35]">
        <span
          className={cn(
            "flex items-center gap-1.5 font-bold",
            isSell ? "text-urucum" : "text-folha",
          )}
        >
          <Icon name={isSell ? "arrow-up" : "arrow-down"} size={16} strokeWidth={2.2} />
          {isSell ? "VENDA" : "COMPRA"}
        </span>
        <span className="text-13 text-mist @desk:text-15">
          Avise quando o preço {isSell ? "subir" : "cair"} até
        </span>
      </span>
    </label>
  );
}
