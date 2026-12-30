import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

import type { BillingPeriod } from "../plans-screen";

const OPTIONS: { value: BillingPeriod; label: string }[] = [
  { value: "monthly", label: "Mensal" },
  { value: "annual", label: "Anual" },
];

/** "Mensal | Anual", com a etiqueta do desconto no anual: em que período os preços aparecem. */
export function BillingToggle({
  value,
  discountLabel,
  onChange,
}: {
  value: BillingPeriod;
  /** "10% de desconto". */
  discountLabel: string;
  onChange: (value: BillingPeriod) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div
        role="radiogroup"
        aria-label="Período de cobrança"
        className="flex rounded-full border border-line-strong bg-field p-1"
      >
        {OPTIONS.map((option) => {
          const isSelected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(option.value)}
              className={cn(
                "h-9 cursor-pointer rounded-full border-none px-4.5 text-14 font-bold transition-colors",
                isSelected ? "bg-sand text-canvas" : "bg-transparent text-mist hover:text-sand",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {value === "annual" && <Tag tone="folha">{discountLabel}</Tag>}
    </div>
  );
}
