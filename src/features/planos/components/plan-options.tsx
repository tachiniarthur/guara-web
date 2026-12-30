"use client";

import type { CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

import type { BillingPeriod, PlanId, PlanOffer } from "../plans-screen";
import { PlanPrice } from "./plan-price";

/** Além das linhas dos recursos: o cabeçalho e o botão. */
const HEADER_AND_BUTTON_ROWS = 2;

/**
 * Os planos lado a lado para escolher um: clicar no card escolhe (borda em destaque) e o botão de
 * cada um assina. As linhas dos cards usam o subgrid da grade, então ficam todas na mesma altura.
 */
export function PlanOptions({
  plans,
  period,
  selectedId,
  isBusy,
  onSelect,
  onSubscribe,
}: {
  plans: PlanOffer[];
  period: BillingPeriod;
  selectedId: PlanId | null;
  isBusy: boolean;
  onSelect: (id: PlanId) => void;
  onSubscribe: (id: PlanId) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Planos"
      className="grid gap-x-4 gap-y-6 pt-2 min-[56rem]:grid-cols-2 lg:grid-cols-[repeat(var(--plans),minmax(0,1fr))]"
      style={{ "--plans": plans.length } as CSSProperties}
    >
      {plans.map((plan) => (
        <PlanOption
          key={plan.id}
          plan={plan}
          period={period}
          isSelected={plan.id === selectedId}
          isBusy={isBusy}
          onSelect={() => onSelect(plan.id)}
          onSubscribe={() => onSubscribe(plan.id)}
        />
      ))}
    </div>
  );
}

function PlanOption({
  plan,
  period,
  isSelected,
  isBusy,
  onSelect,
  onSubscribe,
}: {
  plan: PlanOffer;
  period: BillingPeriod;
  isSelected: boolean;
  isBusy: boolean;
  onSelect: () => void;
  onSubscribe: () => void;
}) {
  const titleId = `plano-${plan.id}`;
  const price = plan.prices[period];
  return (
    <section
      aria-labelledby={titleId}
      onClick={onSelect}
      style={{ gridRow: `span ${plan.features.length + HEADER_AND_BUTTON_ROWS}` }}
      className={cn(
        // gap-y-0: sem ele, cada linha herdaria o espaço entre cards da grade (24 px por linha).
        // O controle é o rádio escondido: com o teclado, o foco dele aparece no card inteiro.
        "relative grid cursor-pointer grid-rows-subgrid gap-y-0 rounded-card bg-card transition-[border-color,background-color,box-shadow,transform] duration-200 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-tucano",
        isSelected
          ? "border-2 border-tucano shadow-[0_0.75rem_2rem_rgba(0,0,0,0.35)]"
          : "border border-line hover:-translate-y-0.5 hover:border-line-strong hover:bg-shade",
      )}
    >
      {plan.isFeatured && (
        <span
          className={cn(
            "absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-11 font-bold tracking-[0.06em] whitespace-nowrap uppercase transition-colors",
            isSelected ? "bg-tucano text-canvas" : "border border-line-strong bg-card text-sand",
          )}
        >
          Mais popular
        </span>
      )}
      <div className="flex flex-col gap-1.5 px-4 pt-5 pb-2.5">
        <h2 id={titleId} className="m-0 text-18 font-bold">
          {plan.name}
        </h2>
        <PlanPrice price={price} />
        <span className="text-13 leading-snug text-mist">{plan.pitch}</span>
        <input
          type="radio"
          name="plano"
          aria-label={`${plan.name}, ${price.spokenLabel}`}
          checked={isSelected}
          onChange={onSelect}
          className="sr-only"
        />
      </div>
      <ul className="contents">
        {plan.features.map((feature) => (
          <PlanFeature key={feature.label} {...feature} />
        ))}
      </ul>
      <div className="self-end px-4 pt-3 pb-4">
        <Button
          variant={isSelected ? "primary" : "secondary"}
          size="md"
          block
          disabled={isBusy}
          onClick={(event) => {
            // O clique no card só escolhe o plano.
            event.stopPropagation();
            onSubscribe();
          }}
        >
          <span>{`Assinar o ${plan.name}`}</span>
        </Button>
      </div>
    </section>
  );
}

/** Um recurso do plano; o que ele não tem aparece apagado. */
function PlanFeature({ label, isIncluded }: PlanOffer["features"][number]) {
  return (
    <li
      className={cn(
        "flex items-start gap-2 px-4 py-1 text-14 leading-snug",
        isIncluded ? "text-sand" : "text-caption",
      )}
    >
      <span className={cn("mt-px", isIncluded ? "text-folha" : "text-caption")}>
        <Icon name={isIncluded ? "check" : "x"} size={16} strokeWidth={2.2} />
      </span>
      <span>
        {!isIncluded && <span className="sr-only">Não inclui: </span>}
        {label}
      </span>
    </li>
  );
}
