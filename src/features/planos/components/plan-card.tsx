import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { Tag } from "@/components/ui/tag";
import { cn } from "@/lib/utils";

import type { BillingPeriod, PlanOffer } from "../plans-screen";
import { PlanPrice } from "./plan-price";

/** Card de um plano. `isCompact`: rótulos curtos do tablet e do desktop ("Escolher este"). */
export function PlanCard({
  plan,
  period,
  isCompact = false,
  onChoose,
}: {
  plan: PlanOffer;
  period: BillingPeriod;
  isCompact?: boolean;
  onChoose: () => void;
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-3.5 rounded-card bg-card p-5",
        plan.isCurrent ? "border-2 border-tucano" : "border border-line",
      )}
    >
      <div className="flex items-center justify-between gap-2.5">
        <h2 className="m-0 grow font-display text-22 font-bold">{plan.name}</h2>
        {plan.isCurrent && (
          <Tag tone="tucano" status>
            <Icon name="check" size={14} strokeWidth={2} />
            Seu plano
          </Tag>
        )}
      </div>
      <PlanPrice price={plan.prices[period]} />
      <div className="flex flex-col gap-2 rounded-[0.875rem] bg-field px-3.5 py-3">
        <span className="flex items-center gap-2 font-bold">
          <span className="text-mist">
            <Icon name="bank" size={18} />
          </span>
          {plan.banksLabel}
        </span>
        <span className="flex items-center gap-2 text-14 text-mist">
          <Icon name="chat" size={18} />
          {plan.questionsLabel}
        </span>
      </div>
      <ul className="m-0 flex grow list-none flex-col gap-2 p-0">
        {plan.highlights.map((highlight) => (
          <li key={highlight} className="flex items-start gap-2 text-14 text-mist">
            <span className="mt-0.5 text-folha">
              <Icon name="check" size={16} strokeWidth={2.2} />
            </span>
            {highlight}
          </li>
        ))}
      </ul>
      {plan.downgradeNotice && (
        <Note icon="alert-triangle" tone="warning" className="gap-2.5">
          {isCompact ? plan.downgradeNotice.short : plan.downgradeNotice.long}
        </Note>
      )}
      <Button
        variant={plan.id === "pro" ? "primary" : "secondary"}
        size="lg"
        block
        disabled={plan.isCurrent}
        className={cn(isCompact && !plan.isCurrent && "text-14")}
        onClick={onChoose}
      >
        <span>{chooseLabel(plan, isCompact)}</span>
      </Button>
    </section>
  );
}

function chooseLabel(plan: PlanOffer, isCompact: boolean): string {
  if (plan.isCurrent) return "Plano atual";
  return isCompact ? "Escolher este" : `Mudar para o ${plan.name}`;
}
