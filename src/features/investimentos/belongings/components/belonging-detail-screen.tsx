"use client";

import { useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Presence } from "@/components/ui/presence";

import { PLACEHOLDER_BELONGING } from "../belonging-placeholders";
import { useBelonging } from "../belongings-screen";
import { EditBelongingDialog, RemoveBelongingDialog } from "./belonging-dialogs";
import { BelongingValueCard, FinancingPanel, NetWorthSharePanel } from "./belonging-panels";

type OpenDialog = "edit" | "remove" | null;

/** Imóvel ou veículo (`/investimentos/bens/<id>`). */
export function BelongingDetailScreen({ id }: { id: string }) {
  const { belonging, hasFailed } = useBelonging(id);
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);

  const title = belonging?.name ?? "Bem";
  const header = <MobileHeader title={title} back="/investimentos" balanced />;
  if (hasFailed) {
    return (
      <Page padding="detail" header={header}>
        <ErrorBlock />
      </Page>
    );
  }

  const shown = belonging ?? PLACEHOLDER_BELONGING;
  const actions = <BelongingActions onOpen={setOpenDialog} />;
  const closeDialog = () => setOpenDialog(null);
  return (
    <Page padding="detail" zoom={1.4} className="gap-4 @tab:gap-5 @desk:gap-6" header={header}>
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Investimentos", href: "/investimentos" }, { label: title }]}
      />
      {!belonging && <LoadingStatus />}
      <Skeleton active={!belonging}>
        <DetailHeader
          title={shown.name}
          actions={<div className="hidden @desk:block">{actions}</div>}
        />
        <div className="flex flex-col gap-4 @tab:gap-5 @desk:grid @desk:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @desk:items-stretch">
          <BelongingValueCard belonging={shown} />
          <div className="@desk:hidden">{actions}</div>
          <NetWorthSharePanel belonging={shown} />
        </div>
        <div className="@tab:max-w-[40rem]">
          <FinancingPanel belonging={shown} />
        </div>
      </Skeleton>
      {belonging && (
        <Presence show={openDialog !== null}>
          {openDialog === "edit" && (
            <EditBelongingDialog belonging={belonging} onClose={closeDialog} />
          )}
          {openDialog === "remove" && (
            <RemoveBelongingDialog belonging={belonging} onClose={closeDialog} />
          )}
        </Presence>
      )}
    </Page>
  );
}

function BelongingActions({ onOpen }: { onOpen: (dialog: OpenDialog) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm" onClick={() => onOpen("edit")}>
        <Icon name="edit" size={18} />
        <span>Corrigir valor ou saldo</span>
      </Button>
      <Button variant="danger-outline" size="sm" onClick={() => onOpen("remove")}>
        <Icon name="trash" size={18} />
        <span>Excluir bem</span>
      </Button>
    </div>
  );
}
