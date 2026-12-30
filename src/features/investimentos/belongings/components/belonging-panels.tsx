import type { ReactNode } from "react";

import { DetailList } from "@/components/ui/detail-list";
import { Icon } from "@/components/ui/icon";
import { MataCard } from "@/components/ui/mata-card";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { barWidth } from "@/lib/bar-width";

import type { BelongingView } from "../belongings-screen";

const KIND_ICONS = { real_estate: "building", vehicle: "car-front" } as const;

/** O bem e quanto a pessoa estima que ele vale. */
export function BelongingValueCard({ belonging }: { belonging: BelongingView }) {
  return (
    <MataCard className="gap-2">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-folha-bg text-folha"
        >
          <Icon name={KIND_ICONS[belonging.kind]} size={20} />
        </span>
        <span className="flex flex-col leading-[1.3]">
          <span className="text-14 text-[#C5D8CB]">{belonging.caption}</span>
          <strong className="text-18">{belonging.name}</strong>
        </span>
      </div>
      <span className="text-14 text-[#C5D8CB]">Valor estimado por você</span>
      <span className="font-display text-36 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
        {belonging.value.formatted}
      </span>
      <span className="text-14 text-[#E4EEE6]">{belonging.valuedLabel}</span>
    </MataCard>
  );
}

export function NetWorthSharePanel({ belonging }: { belonging: BelongingView }) {
  return (
    <Section title="No seu patrimônio">
      <DetailList
        items={[
          { label: "Valor líquido deste bem", value: belonging.net.formatted },
          { label: "Parte do patrimônio", value: belonging.netWorthShareLabel },
          { label: "Alocação do perfil", value: "não entra" },
        ]}
      />
    </Section>
  );
}

export function FinancingPanel({ belonging: { financing, net } }: { belonging: BelongingView }) {
  if (!financing) {
    return (
      <Section title="Financiamento">
        <p className="m-0 text-14 text-mist">Quitado: não há saldo devedor informado.</p>
      </Section>
    );
  }
  return (
    <Section title="Financiamento">
      <div className="grid grid-cols-2 items-stretch gap-2.5">
        <StatTile
          label="Saldo devedor"
          value={financing.debt.formatted}
          valueClassName="text-19 text-urucum"
        />
        <StatTile
          label="Valor líquido"
          value={net.formatted}
          hint="valor menos a dívida"
          valueClassName="text-19 text-folha"
        />
      </div>
      {financing.paidPct !== null && <PaidShare paidPct={financing.paidPct} />}
      <Note icon="info-lg" tone="info">
        O saldo devedor não atualiza sozinho. Quando chegar o extrato do financiamento, corrija o
        saldo aqui.
      </Note>
    </Section>
  );
}

function PaidShare({ paidPct }: { paidPct: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-13 text-mist">
        <span>Já é seu</span>
        <strong className="text-sand">{paidPct}%</strong>
      </div>
      <div aria-hidden="true" className="relative h-2.5 rounded-[5px] bg-shade">
        <div
          className="h-2.5 origin-left animate-grow-x rounded-[5px] bg-folha"
          style={{ width: barWidth(paidPct) }}
        />
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Panel className="p-4.5 @tab:p-5.5">
      <PanelHeader title={title} titleClassName="text-17 tracking-normal @tab:text-19" />
      {children}
    </Panel>
  );
}
