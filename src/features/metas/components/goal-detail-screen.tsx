"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { panelLinkClass } from "@/components/ui/panel";
import { Presence } from "@/components/ui/presence";
import { useSession } from "@/lib/session";
import { isNotFoundError, isPlanLimitError } from "@/lib/api";
import { isUuid } from "@/lib/uuid";

import { PLACEHOLDER_GOAL } from "../goal-placeholders";
import { useGoal, type GoalView } from "../goals-screen";
import {
  GoalMilestonesPanel,
  GoalPacePanel,
  GoalProgressCard,
  GoalSourcePanel,
} from "./goal-detail-panels";
import { EditGoalDialog, RemoveGoalDialog } from "./goal-dialogs";
import { GoalsPlanBlock } from "./goals-plan-block";
import { GoalsTip } from "./goals-tip";

type OpenDialog = "edit" | "remove" | null;

/** Uma meta (`/metas/<id>`), toda com dados da API. */
export function GoalDetailScreen({ id }: { id: string }) {
  const { live } = useSession();
  const { data: goal, error, isLoadingError } = useGoal(id, { enabled: live });
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);

  if (!isUuid(id) || isNotFoundError(error)) notFound();

  const title = goal?.name ?? "Meta";
  const header = <MobileHeader title={title} back="/metas" balanced />;
  if (!live || isLoadingError) {
    return (
      <Page padding="detail" header={header}>
        {isPlanLimitError(error) ? <GoalsPlanBlock /> : <ErrorBlock />}
      </Page>
    );
  }

  const closeDialog = () => setOpenDialog(null);
  return (
    <Page padding="detail" zoom={1.4} className="gap-4 @tab:gap-5 @desk:gap-6" header={header}>
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Metas", href: "/metas" }, { label: title }]}
      />
      {!goal && <LoadingStatus />}
      <Skeleton active={!goal}>
        <GoalDetail goal={goal ?? PLACEHOLDER_GOAL} onOpenDialog={setOpenDialog} />
      </Skeleton>
      {goal && (
        <Presence show={openDialog !== null}>
          {openDialog === "edit" && <EditGoalDialog goal={goal} onClose={closeDialog} />}
          {openDialog === "remove" && <RemoveGoalDialog goal={goal} onClose={closeDialog} />}
        </Presence>
      )}
    </Page>
  );
}

function GoalDetail({
  goal,
  onOpenDialog,
}: {
  goal: GoalView;
  onOpenDialog: (dialog: OpenDialog) => void;
}) {
  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="secondary" size="sm" onClick={() => onOpenDialog("edit")}>
        <Icon name="edit" size={18} />
        <span>Corrigir</span>
      </Button>
      <Button variant="danger-outline" size="sm" onClick={() => onOpenDialog("remove")}>
        <Icon name="trash" size={18} />
        <span>Excluir</span>
      </Button>
    </div>
  );
  return (
    <>
      <DetailHeader
        title={goal.name}
        subtitle={goal.createdLabel}
        actions={<div className="hidden @tab:block">{actions}</div>}
      />
      <div className="@tab:hidden">{actions}</div>
      <div className="flex flex-col gap-4 @tab:grid @tab:grid-cols-2 @tab:items-start @desk:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] @desk:gap-5">
        <div className="flex min-w-0 flex-col gap-4">
          <GoalProgressCard goal={goal} />
          <GoalPacePanel goal={goal} />
          <GoalsTip question={`Como está a minha meta ${goal.name}?`}>
            {`Quer ajuda para chegar em ${goal.target.formatted} até ${goal.targetDateLabel}? Pergunte ao Guará: ele lê esta meta e a sua carteira.`}
          </GoalsTip>
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <GoalSourcePanel goal={goal} />
          <GoalMilestonesPanel milestones={goal.milestones} />
          <Link href="/simulador/objetivo" className={panelLinkClass}>
            Simular outro ritmo
            <Icon name="chevron-right" size={16} />
          </Link>
        </div>
      </div>
    </>
  );
}
