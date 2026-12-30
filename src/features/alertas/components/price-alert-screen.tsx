"use client";

import { notFound, useRouter } from "next/navigation";
import { Suspense } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button, ButtonLink } from "@/components/ui/button";
import { DialogText, UrlDialog } from "@/components/ui/confirm-dialog";
import { useSession } from "@/features/acesso/session";
import { isNotFoundError } from "@/lib/api";
import { isUuid } from "@/lib/uuid";

import {
  usePriceAlertScreen,
  useRemovePriceAlert,
  type PriceAlertScreenData,
} from "../alerts-screen";
import { findPrototypePriceAlert } from "../prototype";
import {
  AlertAbout,
  AlertActions,
  AlertChart,
  AlertSummary,
  AlertTip,
  AlertTriggers,
  NextStepPanel,
} from "./alert-detail";

/** Um alerta de preço: com login, o da API; no protótipo, o de exemplo. */
export function PriceAlertScreen({ id }: { id: string }) {
  const { live } = useSession();
  const { data, error } = usePriceAlertScreen(id, { enabled: live });
  const alert = live ? data : findPrototypePriceAlert(id);
  if (alert) {
    return (
      <>
        <PriceAlertBody alert={alert} />
        <Suspense>
          <CancelAlertDialog alert={alert} isLive={live} />
        </Suspense>
      </>
    );
  }
  if (!live || !isUuid(id) || isNotFoundError(error)) notFound();
  return (
    <Page
      padding="detail"
      header={<MobileHeader title="Alerta de preço" back="/alertas" balanced />}
    >
      {error ? <ErrorBlock /> : <LoadingStatus />}
    </Page>
  );
}

function PriceAlertBody({ alert }: { alert: PriceAlertScreenData }) {
  const direction = alert.direction === "sell" ? "Venda" : "Compra";
  const isTriggered = alert.trigger !== null;
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={
        <MobileHeader
          title="Alerta de preço"
          subtitle={`${alert.symbol} · ${direction.toLowerCase()}`}
          back="/alertas"
          balanced
        />
      }
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[
          { label: "Alertas", href: "/alertas" },
          { label: "Alertas de preço", href: "/alertas/precos" },
          { label: alert.symbol },
        ]}
      />
      <DetailHeader
        title={`Alerta do ${alert.symbol}`}
        subtitle={`${direction} · alvo de ${alert.target.formatted}`}
        actions={<AlertActions alert={alert} />}
      />

      {/* Celular */}
      <div className="contents @tab:hidden">
        {isTriggered && <AlertTip alert={alert} />}
        <AlertSummary alert={alert} />
        <AlertActions alert={alert} />
        <AlertChart alert={alert} />
        <AlertAbout alert={alert} />
        <AlertTriggers alert={alert} />
        {!isTriggered && <AlertTip alert={alert} />}
      </div>

      {/* Tablet */}
      <div className="hidden flex-col gap-5 @tab:flex @desk:hidden">
        {isTriggered && <AlertTip alert={alert} />}
        <AlertSummary alert={alert} />
        <AlertChart alert={alert} />
        <div className="grid grid-cols-2 items-stretch gap-4">
          <AlertAbout alert={alert} />
          <AlertTriggers alert={alert} />
        </div>
        {!isTriggered && <AlertTip alert={alert} />}
      </div>

      {/* Desktop */}
      <div className="hidden flex-col gap-6 @desk:flex">
        {isTriggered && <AlertTip alert={alert} />}
        <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-stretch gap-5">
          <div className="flex min-w-0 flex-col gap-4">
            <AlertSummary alert={alert} />
            <AlertChart alert={alert} variant="wide" className="grow" />
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <AlertAbout alert={alert} />
            {!isTriggered && <AlertTip alert={alert} />}
            <AlertTriggers alert={alert} className={isTriggered ? undefined : "grow"} />
            {isTriggered && <NextStepPanel />}
          </div>
        </div>
      </div>
    </Page>
  );
}

function CancelAlertDialog({ alert, isLive }: { alert: PriceAlertScreenData; isLive: boolean }) {
  const router = useRouter();
  const remove = useRemovePriceAlert(alert.id);
  const goToAlerts = () => router.replace("/alertas");
  const confirm = () => {
    // No protótipo não há o que apagar: só volta para a lista.
    if (isLive) remove.mutate(undefined, { onSuccess: goToAlerts });
    else goToAlerts();
  };
  return (
    <UrlDialog
      param="cancelar"
      title={`Cancelar o alerta do ${alert.symbol}?`}
      actions={
        <>
          <ButtonLink
            href={`/alertas/precos/${alert.id}`}
            scroll={false}
            variant="ghost"
            size="md"
            className="text-15"
          >
            <span>Manter</span>
          </ButtonLink>
          <Button
            variant="danger"
            size="md"
            className="text-15"
            disabled={remove.isPending || remove.isSuccess}
            onClick={confirm}
          >
            <span>Cancelar alerta</span>
          </Button>
        </>
      }
    >
      <DialogText>
        O Guará para de acompanhar o {alert.symbol} para este alvo. Você pode criar outro alerta
        quando quiser.
      </DialogText>
      {remove.isError && (
        <p role="alert" className="m-0 text-13 text-urucum">
          {remove.error.message}
        </p>
      )}
    </UrlDialog>
  );
}
