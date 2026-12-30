import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Panel, PanelHeader } from "@/components/ui/panel";

import type { CurrentPlan } from "../plans-screen";

/** "Cobrança": o período contratado, a troca entre mensal e anual e a regra da mudança de plano. */
export function BillingPanel({
  billing,
  note,
  isSwitching,
  failure,
  onSwitch,
  className = "p-5",
  children,
}: {
  billing: CurrentPlan["billing"];
  note: string;
  isSwitching: boolean;
  failure: string | null;
  onSwitch: () => void;
  className?: string;
  children?: ReactNode;
}) {
  const goesToAnnual = billing.otherPeriod === "annual";
  return (
    <Panel className={className}>
      <PanelHeader title="Cobrança" titleClassName="text-18 tracking-normal" />
      <div className="flex flex-col gap-3">
        <p className="m-0 text-14 text-sand">
          <strong>{billing.periodLabel}</strong>
          {` · ${billing.priceLabel}`}
        </p>
        <p className="m-0 text-13 leading-[1.55] text-caption">{billing.otherPeriodText}</p>
        <Button
          variant={goesToAnnual ? "primary" : "secondary"}
          size="md"
          className="self-start"
          disabled={isSwitching}
          onClick={onSwitch}
        >
          <span>{goesToAnnual ? "Mudar para o anual" : "Mudar para o mensal"}</span>
        </Button>
        {failure && (
          <p role="alert" className="m-0 text-13 text-urucum">
            {failure}
          </p>
        )}
      </div>
      <p className="m-0 text-13 leading-[1.55] text-caption">{note}</p>
      {children}
    </Panel>
  );
}
