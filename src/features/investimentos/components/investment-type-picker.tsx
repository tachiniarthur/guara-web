"use client";

import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";

import type { InvestmentType } from "../investment-input";

const INVESTMENT_TYPES: { type: InvestmentType; label: string }[] = [
  { type: "listed", label: "Ações, FIIs e ETFs" },
  { type: "fixed_income", label: "Renda fixa" },
  { type: "crypto", label: "Cripto" },
];

/** Bens ficam fora da alocação e têm cadastro próprio. */
const BELONGING_FORMS = [
  { href: "/investimentos/bens/imovel/novo", label: "Imóvel" },
  { href: "/investimentos/bens/veiculo/novo", label: "Veículo" },
];

/** Tipo de investimento: pílulas em 2 colunas no mobile; trilho segmentado em 3 colunas a partir do tablet. */
export function InvestmentTypePicker({
  value,
  onChange,
}: {
  value: InvestmentType;
  onChange: (type: InvestmentType) => void;
}) {
  const router = useRouter();
  return (
    <div
      role="group"
      aria-label="Tipo de investimento"
      className="grid grid-cols-2 gap-2 @tab:grid-cols-3 @tab:gap-1 @tab:rounded-tile @tab:bg-shade @tab:p-1"
    >
      {INVESTMENT_TYPES.map(({ type, label }) => (
        <TypeButton
          key={type}
          label={label}
          isPressed={type === value}
          onClick={() => onChange(type)}
        />
      ))}
      {BELONGING_FORMS.map(({ href, label }) => (
        <TypeButton key={href} label={label} onClick={() => router.push(href)} />
      ))}
    </div>
  );
}

function TypeButton({
  label,
  isPressed = false,
  onClick,
}: {
  label: string;
  isPressed?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={isPressed}
      onClick={onClick}
      className={cn(
        "flex h-11 min-w-0 items-center gap-1.5 rounded-full border px-3.5 text-14 font-medium whitespace-nowrap transition-colors @tab:justify-center @tab:border-0 @tab:px-3",
        isPressed
          ? "border-sand bg-sand text-canvas @tab:bg-card @tab:font-bold @tab:text-sand @tab:shadow-[0_1px_2px_rgba(0,0,0,.08)]"
          : "border-line bg-card text-mist hover:text-sand @tab:bg-transparent",
      )}
    >
      {label}
    </button>
  );
}
