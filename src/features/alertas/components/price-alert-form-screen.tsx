"use client";

import { notFound } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import { Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { isNotFoundError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { isUuid } from "@/lib/uuid";

import { usePriceAlertScreen, type PriceAlertScreenData } from "../alerts-screen";
import { findPrototypePriceAlert } from "../prototype";
import { PriceAlertForm, type PriceAlertFormCopy } from "./price-alert-form";
import { PrototypePriceAlertForm } from "./prototype-price-alert-form";

const PRICE_ALERTS_HREF = "/alertas/precos";

const NEW_ALERT_COPY: PriceAlertFormCopy = {
  title: "Novo alerta de preço",
  crumbs: [],
  closeHref: "/alertas",
  submitLabel: "Criar alerta",
  savingLabel: "Criando…",
};

/** Editar o alvo de um alerta ativo ou, se já disparou, renovar com outro alvo. */
function getSavedAlertCopy(alert: PriceAlertScreenData): PriceAlertFormCopy {
  const href = `${PRICE_ALERTS_HREF}/${alert.id}`;
  const shared = {
    crumbs: [
      { label: "Alertas de preço", href: PRICE_ALERTS_HREF },
      { label: alert.symbol, href },
    ],
    closeHref: href,
  };
  return alert.trigger
    ? {
        ...shared,
        title: "Renovar alerta",
        submitLabel: "Criar alerta",
        savingLabel: "Criando…",
      }
    : {
        ...shared,
        title: "Editar alerta",
        submitLabel: "Salvar alterações",
        savingLabel: "Salvando…",
      };
}

/** Novo alerta de preço: com login, cria pela API; no protótipo, o formulário de exemplo. */
export function NewPriceAlertScreen() {
  const { live } = useSession();
  if (!live) return <PrototypePriceAlertForm copy={NEW_ALERT_COPY} />;
  return <PriceAlertForm alert={null} copy={NEW_ALERT_COPY} />;
}

export function EditPriceAlertScreen({ id }: { id: string }) {
  const { live } = useSession();
  const { data, error } = usePriceAlertScreen(id, { enabled: live });
  const alert = live ? data : findPrototypePriceAlert(id);
  if (alert) {
    const copy = getSavedAlertCopy(alert);
    return live ? (
      <PriceAlertForm alert={alert} copy={copy} />
    ) : (
      <PrototypePriceAlertForm copy={copy} />
    );
  }
  if (!live || !isUuid(id) || isNotFoundError(error)) notFound();
  return (
    <Page
      padding="form"
      header={<MobileHeader title="Editar alerta" close={`${PRICE_ALERTS_HREF}/${id}`} />}
    >
      {error ? <ErrorBlock /> : <LoadingStatus />}
    </Page>
  );
}
