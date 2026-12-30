"use client";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

import { PlannedExpensesPanel } from "./planned-expenses-panel";
import { SuggestedExpensesPanel } from "./suggested-expenses-panel";

/**
 * Gastos futuros: as sugestões de gasto recorrente vindas do extrato e os que a pessoa cadastrou
 * ou aceitou. Todos contam só na previsão dos meses depois do atual.
 */
export function PlannedExpensesScreen() {
  return (
    <Page
      padding="list"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Gastos futuros" close="/gastos" />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Gastos", href: "/gastos" }, { label: "Gastos futuros" }]}
      />
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="hidden flex-col gap-1.5 @tab:flex">
          <h1 className="m-0 font-display text-28 leading-[1.15] font-extrabold tracking-[-0.01em] @desk:text-32">
            Gastos futuros
          </h1>
          <p className="m-0 text-15 text-mist">
            Gastos fixos que entram na previsão dos próximos meses
          </p>
        </div>
        <ButtonLink href="/gastos/futuros/novo" variant="primary" size="md" className="text-15">
          <Icon name="plus" size={18} />
          <span>Adicionar gasto futuro</span>
        </ButtonLink>
      </header>
      <SuggestedExpensesPanel />
      <PlannedExpensesPanel />
    </Page>
  );
}
