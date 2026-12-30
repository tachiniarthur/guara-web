import { Panel, PanelHeader } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

import type { PlansScreenData } from "../plans-screen";

/** Tabela "Comparar recursos" (tablet e desktop), com a coluna do plano atual destacada. */
export function PlanComparison({
  plans,
  comparison,
  className,
}: Pick<PlansScreenData, "plans" | "comparison"> & { className?: string }) {
  const currentId = plans.find((plan) => plan.isCurrent)?.id;
  return (
    <Panel className={className}>
      <PanelHeader title="Comparar recursos" titleClassName="tracking-normal" />
      <table className="w-full border-collapse text-14">
        <thead>
          <tr>
            <td />
            {plans.map((plan) => (
              <th
                key={plan.id}
                scope="col"
                className={cn(
                  "px-3 py-2.5 text-left text-13 font-bold",
                  plan.isCurrent ? "text-tucano" : "text-caption",
                )}
              >
                {plan.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison.map(({ feature, values }) => (
            <tr key={feature} className="border-t border-line">
              <th scope="row" className="py-[0.6875rem] pr-3 pl-0 text-left font-medium text-mist">
                {feature}
              </th>
              {values.map(({ planId, label }) => (
                <td
                  key={planId}
                  className={cn(
                    "px-3 py-[0.6875rem]",
                    planId === currentId ? "bg-tucano/6 font-bold" : "font-medium",
                  )}
                >
                  {label}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
