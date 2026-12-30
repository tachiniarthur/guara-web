"use client";

import Link from "next/link";

import { Donut } from "@/components/charts/donut";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

import { OTHER_CATEGORIES_COLOR, categoryColor } from "../category-colors";
import type { CategorySpending } from "../spending-screen";

type BreakdownVariant = "wide" | "medium" | "narrow";

/**
 * Rosca + lista de categorias.
 * "wide": rosca de 260 ao lado · "medium": rosca de 160 ao lado · "narrow": rosca de 180 em cima, sem
 * percentual. `month` (`yyyy-MM`): a categoria abre nele (`?mes=`); `null` = o mês atual.
 */
export function CategoryBreakdown({
  variant,
  categories,
  month,
}: {
  variant: BreakdownVariant;
  categories: CategorySpending;
  month: string | null;
}) {
  const donut = <CategoryDonut variant={variant} categories={categories} />;
  const list = <CategoryList variant={variant} categories={categories} month={month} />;
  if (variant === "narrow") {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex justify-center">{donut}</div>
        {list}
      </div>
    );
  }
  if (variant === "medium") {
    return (
      <div className="flex items-center gap-7">
        {donut}
        {list}
      </div>
    );
  }
  return (
    <div className="grid grow grid-cols-[auto_minmax(0,1fr)] items-stretch gap-10">
      <div className="flex items-center justify-center">{donut}</div>
      {list}
    </div>
  );
}

const donutSize: Record<BreakdownVariant, { size: number; box?: number; radius?: number }> = {
  wide: { size: 260, box: 180, radius: 79 },
  medium: { size: 160, box: 160, radius: 69 },
  narrow: { size: 180 },
};

function CategoryDonut({
  variant,
  categories: { items, other, total },
}: {
  variant: BreakdownVariant;
  categories: CategorySpending;
}) {
  const segments = [
    ...items.map(({ spent }, rank) => ({ value: spent.cents ?? 0, color: categoryColor(rank) })),
    { value: other.spent.cents ?? 0, color: OTHER_CATEGORIES_COLOR },
  ];
  return (
    <Donut segments={segments} {...donutSize[variant]}>
      <span className="text-12 text-caption">Saídas</span>
      <span className="font-display text-20 font-extrabold tracking-[-0.01em] tabular-nums">
        {total.formatted}
      </span>
    </Donut>
  );
}

function CategoryList({
  variant,
  categories: { items, other },
  month,
}: {
  variant: BreakdownVariant;
  categories: CategorySpending;
  month: string | null;
}) {
  const isNarrow = variant === "narrow";
  // Largo: as linhas dividem a altura do card (que acompanha Lançamentos ao lado).
  const isWide = variant === "wide";
  const rowClass = cn(
    "flex items-center gap-3 border-b border-line text-sand no-underline",
    isNarrow ? "min-h-[3.5625rem]" : "min-h-[3.3125rem]",
    isWide && "h-full",
  );
  return (
    <ul
      className={cn(
        "m-0 min-w-0 list-none p-0",
        !isNarrow && "grow",
        isWide && "flex h-full flex-col",
      )}
    >
      {items.map((category, rank) => (
        <li key={category.categoryId} className={cn(isWide && "flex-1")}>
          <Link
            href={`/gastos/categorias/${category.categoryId}${month ? `?mes=${month}` : ""}`}
            className={rowClass}
          >
            <ColorMark color={categoryColor(rank)} isTall={isNarrow} />
            <span className="flex min-w-0 grow flex-col leading-[1.3]">
              <span className="truncate font-bold">{category.name}</span>
              <span className="truncate text-12 text-caption">
                {isNarrow ? category.countLabel : `${category.countLabel} · ${category.sharePct}%`}
              </span>
            </span>
            <span className="shrink-0 font-bold whitespace-nowrap tabular-nums">
              {category.spent.formatted}
            </span>
            <Icon name="chevron-right" size={18} className="shrink-0 text-caption" />
          </Link>
        </li>
      ))}
      {/* O resto da rosca (cinza): soma das outras categorias, sem página própria. */}
      {(other.spent.cents ?? 0) > 0 && (
        <li className={cn(isWide && "flex-1")}>
          <div className={cn(rowClass, "border-b-0")}>
            <ColorMark color={OTHER_CATEGORIES_COLOR} isTall={isNarrow} />
            <span className="flex min-w-0 grow flex-col leading-[1.3]">
              <span className="font-bold">Outros gastos</span>
              <span className="text-12 text-caption">
                {isNarrow ? "outras categorias" : `outras categorias · ${other.sharePct}%`}
              </span>
            </span>
            <span className="shrink-0 font-bold whitespace-nowrap tabular-nums">
              {other.spent.formatted}
            </span>
            <span aria-hidden="true" className="w-4.5" />
          </div>
        </li>
      )}
    </ul>
  );
}

function ColorMark({ color, isTall }: { color: string; isTall: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("w-2.5 shrink-0 rounded-[3px]", isTall ? "h-7" : "h-6.5")}
      style={{ background: color }}
    />
  );
}
