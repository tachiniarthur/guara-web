"use client";

import Link from "next/link";

import { donutSizes } from "@/components/charts/share-donut";
import { OpenChat } from "@/components/chat/open-chat";
import { CardAction, CardBody, CardNote } from "@/components/states/screen-state-context";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

import type { AllocationView } from "../allocation-screen";
import { AllocationVsTarget, ClassLegend } from "./allocation-vs-target";
import { ClassBarHeading, ClassBarList } from "./class-bar-list";
import { OffTargetSummary } from "./off-target-summary";

type Variant = "desktop" | "tablet" | "mobile";

const PADDING: Record<Variant, string> = { desktop: "p-6", tablet: "", mobile: "p-4" };

const linkClass =
  "inline-flex min-h-6 items-center gap-1 border-none bg-transparent p-0 text-14 font-bold whitespace-nowrap text-sand underline hover:text-tucano";

/** Alocação atual × alvo do perfil, classe por classe (tela Investimentos). */
export function AllocationCard({
  allocation,
  variant,
}: {
  allocation: AllocationView;
  variant: Variant;
}) {
  const { profile, classes } = allocation;
  const isDesktop = variant === "desktop";
  const isTablet = variant === "tablet";
  const subtitle = profile
    ? `Sua carteira comparada ao perfil ${profile.label}`
    : "Sua carteira por classe";
  return (
    <Panel className={cn("gap-4", PADDING[variant])}>
      <PanelHeader
        title="Alocação"
        subtitle={<CardNote>{subtitle}</CardNote>}
        titleClassName={isDesktop ? undefined : "text-18"}
        action={
          isDesktop ? (
            <CardAction>
              <FullAllocationLink />
            </CardAction>
          ) : undefined
        }
      />
      <CardBody className="grow gap-4">
        <AllocationVsTarget
          allocation={allocation}
          dims={isDesktop ? donutSizes.lg : donutSizes.sm}
          compact={isTablet}
        />
        {!isTablet && <ClassLegend classes={classes} />}
        <div className="flex flex-col gap-1.5 border-t border-line pt-3.5">
          <ClassBarHeading hasTarget={profile !== null} />
          <ClassBarList allocation={allocation} stacked={!isDesktop} />
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-3">
          <OffTargetSummary allocation={allocation} hidesBiggest={isTablet} />
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {!isDesktop && <FullAllocationLink />}
            {profile && (
              <OpenChat
                question="Como está minha carteira em relação ao meu perfil?"
                className={linkClass}
              >
                Conversar com o Guará
                <Icon name="chevron-right" size={16} />
              </OpenChat>
            )}
          </div>
        </div>
      </CardBody>
    </Panel>
  );
}

function FullAllocationLink() {
  return (
    <Link href="/investimentos/alocacao" className={linkClass}>
      Ver alocação completa
      <Icon name="chevron-right" size={16} />
    </Link>
  );
}
