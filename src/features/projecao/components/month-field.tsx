import type { ComponentProps } from "react";

import { inputClass } from "@/components/ui/form";
import { cn } from "@/lib/utils";

/** Campo de mês do navegador, no estilo dos outros campos. */
export function MonthField({
  onChange,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type" | "value" | "onChange"> & {
  value: string;
  onChange: (month: string) => void;
}) {
  return (
    <input
      type="month"
      onChange={(event) => onChange(event.target.value)}
      className={cn(inputClass, "[color-scheme:dark] disabled:opacity-50", className)}
      {...props}
    />
  );
}
