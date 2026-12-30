"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { BankMark } from "./bank-mark";
import { chipClass } from "./chip";
import { Icon, type IconName } from "./icon";

export type FilterChipOption = {
  value: string;
  label: string;
  icon?: IconName;
  /** Filtro de banco: a marca do banco (id ou nome) antes do nome. */
  bank?: string;
};

type FilterChipsProps = {
  options: FilterChipOption[];
  label: string;
  defaultValue?: string;
  /** Opção marcada, quando quem usa controla o filtro. */
  value?: string;
  onChange?: (value: string) => void;
  /** Botão extra ao fim (ex.: "+ Conectar"). */
  trailing?: ReactNode;
  wrap?: boolean;
  /** Altura: 36px (padrão), 40px ou 44px. */
  size?: "sm" | "base" | "md";
  className?: string;
};

/** Grupo de filtros em pílula (só um ativo por vez). */
export function FilterChips({
  options,
  label,
  defaultValue,
  value: controlled,
  onChange,
  trailing,
  wrap = true,
  size = "sm",
  className,
}: FilterChipsProps) {
  const [own, setOwn] = useState(defaultValue ?? options[0]?.value);
  const value = controlled ?? own;
  const setValue = (next: string) => {
    setOwn(next);
    onChange?.(next);
  };

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex items-center gap-2", wrap ? "flex-wrap" : "overflow-hidden", className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => setValue(option.value)}
          className={chipClass(option.value === value, size)}
        >
          {option.icon && <Icon name={option.icon} size={16} />}
          {option.bank && <BankMark bank={option.bank} size={20} />}
          {option.label}
        </button>
      ))}
      {trailing}
    </div>
  );
}

/** Pílula tracejada para adicionar algo ao grupo (ex.: conectar outro banco); com `href`, é link. */
export function AddChip({
  icon = "plus",
  href,
  children,
  className,
}: {
  icon?: IconName;
  href?: string;
  children: ReactNode;
  className?: string;
}) {
  const chipClassName = cn(
    "flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-dashed border-line-strong bg-transparent px-3 text-14 whitespace-nowrap text-mist no-underline hover:text-sand",
    className,
  );
  const content = (
    <>
      <Icon name={icon} size={16} />
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={chipClassName}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={chipClassName}>
      {content}
    </button>
  );
}
