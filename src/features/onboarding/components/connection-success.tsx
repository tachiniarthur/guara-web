"use client";

import type { ReactNode } from "react";

import { BankMark } from "@/components/ui/bank-mark";
import { ButtonLink } from "@/components/ui/button";
import { DetailGrid } from "@/components/ui/detail-list";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { bankBrand, type BankBrand } from "@/lib/banks";
import { useSession } from "@/lib/session";
import { useOnboardingBanks } from "@/stores/onboarding-banks";

import { usePlanBanks } from "../use-plan-banks";
import { MalvoShell, ResultIcon } from "./malvo-screens";

/** O que a conexão trouxe no exemplo do protótipo; a API ainda não conta isso. */
const PROTOTYPE_FOUND = [
  { label: "Contas", value: "2 · corrente e poupança" },
  { label: "Cartão", value: "1 · Itaú Click" },
  { label: "Investimentos", value: "1 · Tesouro Selic 2029" },
  { label: "Lançamentos de setembro", value: "64 organizados" },
];

/** Banco conectado: o que veio dele e os bancos que a pessoa já tem. */
export function ConnectionSuccess({ bank, children }: { bank: BankBrand; children?: ReactNode }) {
  const { live } = useSession();
  return (
    <MalvoShell
      className="gap-4 md:gap-6.5 lg:gap-6"
      mobileActions={
        <>
          <ButtonLink href="/onboarding/bancos" variant="secondary" size="xl">
            <span>Conectar outro</span>
          </ButtonLink>
          <ButtonLink href="/onboarding/perfil/1" variant="primary" size="xl" className="grow">
            <span>Continuar</span>
          </ButtonLink>
        </>
      }
    >
      <div className="flex flex-col items-center gap-3 pt-2 text-center lg:pt-0">
        <ResultIcon tone="folha" icon="check" />
        <h1 className="m-0 font-display text-26 font-extrabold lg:text-30">
          {bank.name} conectado
        </h1>
        <p className="m-0 text-15 leading-[1.55] text-mist">
          Seus dados do {bank.name} já estão no Guará e vão atualizar sozinhos várias vezes ao dia.
        </p>
      </div>
      <div className="flex flex-col gap-4 md:gap-6.5 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:items-stretch lg:gap-5">
        {!live && (
          <Panel className="p-4.5 lg:p-5.5">
            <PanelHeader
              title="O que encontramos"
              titleClassName="text-17 tracking-normal lg:text-18"
            />
            <DetailGrid items={PROTOTYPE_FOUND} className="lg:text-14" />
          </Panel>
        )}
        <ConnectedBanks latest={bank} />
      </div>
      {children}
      <div className="hidden items-center gap-2.5 md:flex">
        <ButtonLink href="/onboarding/bancos" variant="secondary" size="xl">
          <span>Conectar outro banco</span>
        </ButtonLink>
        <div className="grow" />
        <ButtonLink href="/onboarding/perfil/1" variant="primary" size="xl">
          <span>Continuar</span>
        </ButtonLink>
      </div>
    </MalvoShell>
  );
}

function ConnectedBanks({ latest }: { latest: BankBrand }) {
  const connected = useOnboardingBanks((state) => state.connected);
  const plan = usePlanBanks();
  // O banco desta tela entra na lista mesmo que ela seja aberta direto pelo endereço.
  const bankIds = [...new Set([...connected, latest.id])];
  return (
    <Panel className="p-4.5 lg:p-5.5">
      <PanelHeader
        title="Bancos conectados"
        subtitle={plan && `${bankIds.length} de ${plan.limit} conexões do plano ${plan.planName}`}
        titleClassName="text-17 tracking-normal lg:text-18"
      />
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {bankIds.map((bankId) => (
          <li
            key={bankId}
            className="flex items-center gap-3 rounded-[1.125rem] border border-line bg-field p-3.5"
          >
            <BankMark bank={bankId} size={46} />
            <span className="flex min-w-0 grow flex-col leading-[1.3]">
              <strong className="text-16">{bankBrand(bankId).name}</strong>
              <span className="inline-flex items-center gap-1.5 text-13 font-bold text-folha">
                <span aria-hidden="true" className="size-2 rounded-full bg-folha" />
                Funcionando
              </span>
            </span>
            {bankId === latest.id && <span className="text-12 text-caption">Agora</span>}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
