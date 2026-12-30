import type { PlanOffer } from "../plans-screen";

/**
 * Preço de um plano: no mensal, o preço cheio; no anual, o preço por mês em destaque, com o total
 * cobrado no ano e a economia embaixo.
 */
export function PlanPrice({ price }: { price: PlanOffer["prices"]["monthly"] }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="font-display text-30 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
        {price.perMonth.formatted}
        <span className="ml-1 font-sans text-14 font-medium text-mist">/mês</span>
      </span>
      {price.savingsLabel ? (
        <>
          <span className="text-13 text-mist">{price.chargeLabel}</span>
          <span className="text-13 font-bold text-folha">{price.savingsLabel}</span>
        </>
      ) : (
        <span className="text-13 text-caption">{price.chargeLabel}</span>
      )}
    </div>
  );
}
