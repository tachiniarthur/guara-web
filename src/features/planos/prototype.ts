import type { BillingPeriod, PlansScreenData } from "./plans-screen";
import offers from "./prototype-plans.json";

const BILLING = {
  monthly: {
    renewalLabel: "Assinatura mensal · renova em 10/10/2026",
    billing: {
      periodLabel: "Mensal",
      priceLabel: "R$ 43,90 por mês",
      otherPeriod: "annual",
      otherPeriodText:
        "No anual, o Plus sai por R$ 39,51/mês, cobrado R$ 474,12 por ano: você economiza R$ 52,68.",
    },
  },
  annual: {
    renewalLabel: "Assinatura anual · renova em 10/10/2026",
    billing: {
      periodLabel: "Anual",
      priceLabel: "R$ 474,12 por ano (R$ 39,51/mês)",
      otherPeriod: "monthly",
      otherPeriodText: "No mensal, o Plus custa R$ 43,90 por mês, sem o desconto do anual.",
    },
  },
} as const;

/** A tela de Planos do protótipo, no formato da API: quem está no Plus, no período pedido. */
export function prototypePlans(billingPeriod: BillingPeriod = "monthly"): PlansScreenData {
  return {
    ...(offers as Pick<PlansScreenData, "annualDiscountLabel" | "plans" | "comparison">),
    subtitle: "Você está no Plus: 4 bancos e 40 perguntas por mês",
    current: {
      planId: "plus",
      planName: "Plus",
      billingPeriod,
      nextChargeLabel: "10/10",
      banks: { used: 2, limit: 4, label: "2 de 4" },
      questions: { monthName: "setembro", label: "12 de 40", usedPct: 30 },
      ...BILLING[billingPeriod],
    },
  };
}
