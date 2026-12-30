import { ButtonLink } from "@/components/ui/button";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { CategoryScreenData } from "../category-screen";

/** Total da categoria no mês, comparação com os meses anteriores e o teto (quando há). */
export function CategorySummary({ category }: { category: CategoryScreenData }) {
  const { change, budget } = category;
  return (
    <Panel className="gap-2.5 p-4.5">
      <span className="text-14 text-mist">{category.caption}</span>
      <span className="font-display text-34 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
        {category.total.formatted}
      </span>
      <span className="text-14 text-mist">
        {category.shareLabel}
        {change && (
          <>
            {" · "}
            <strong className={change.isIncrease ? "text-urucum" : "text-folha"}>
              {change.label}
            </strong>{" "}
            {change.reference}
          </>
        )}
      </span>
      {budget && <CategoryBudget budget={budget} />}
    </Panel>
  );
}

function CategoryBudget({ budget }: { budget: NonNullable<CategoryScreenData["budget"]> }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between text-14">
        <span className="text-mist">{budget.limitLabel}</span>
        <strong>{budget.statusLabel}</strong>
      </div>
      <div aria-hidden="true" className="relative h-2.5 rounded-[5px] bg-shade">
        <div
          className="h-2.5 origin-left animate-grow-x rounded-[5px] bg-tucano"
          style={{ width: barWidth(budget.usedPct) }}
        />
        {budget.reachedMarks.map((percent) => (
          <span
            key={percent}
            aria-hidden="true"
            className="absolute -top-[3px] h-4 w-0.5 rounded-[1px] bg-sand"
            style={{ left: `calc(${barWidth(percent)} - 1px)` }}
          />
        ))}
      </div>
      <span className="text-12 text-caption">{budget.note}</span>
    </div>
  );
}

/** Onde foi o dinheiro da categoria (subcategorias). */
export function SubcategoriesPanel({
  subcategories,
  className,
}: {
  subcategories: CategoryScreenData["subcategories"];
  className?: string;
}) {
  if (subcategories.length === 0) return null;
  return (
    <Panel className={cn("gap-3.5 p-4.5", className)}>
      <PanelHeader title="Onde foi" titleClassName="text-17 tracking-normal" />
      <RowList>
        {subcategories.map((item, index) => (
          <ListRow
            key={item.name}
            title={item.name}
            meta={item.countLabel}
            value={item.spent.formatted}
            valueMeta={
              <span className="text-12 whitespace-nowrap text-caption">{item.shareLabel}</span>
            }
            divider={index < subcategories.length - 1}
          />
        ))}
      </RowList>
    </Panel>
  );
}

export function AllTransactionsLink() {
  return (
    <ButtonLink href="/gastos/lancamentos" variant="secondary" size="md" block className="text-15">
      <span>Ver todos os lançamentos</span>
    </ButtonLink>
  );
}
