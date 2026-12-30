"use client";

import Link from "next/link";

import { CardAction, CardBody, CardNote } from "@/components/states/screen-state-context";
import { StateBlock } from "@/components/states/state-block";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Panel, panelLinkClass } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

import type { PositionsOverview } from "../investments-screen";
import { PositionCards } from "./position-cards";
import { PositionsTable } from "./positions-table";

type Variant = "desktop" | "tablet" | "mobile";

/** As maiores posições da carteira, com o link para ver todas. */
export function PositionsSection({
  positions,
  total,
  variant,
}: {
  positions: PositionsOverview;
  total: string;
  variant: Variant;
}) {
  if (positions.count === 0) return <NoPositionsPanel variant={variant} />;
  if (variant === "desktop") {
    return (
      <Panel className="gap-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="m-0 font-display text-20 leading-[1.25] font-bold tracking-[-0.01em]">
              Posições
            </h2>
            <p className="m-0 text-14 text-mist">
              <CardNote numbers>{`${positions.countLabel} · ${total}`}</CardNote>
            </p>
          </div>
          <CardAction>
            <SeeAllLink count={positions.count} />
          </CardAction>
        </div>
        <CardBody className="grow gap-4">
          <PositionsTable positions={positions} total={total} />
          <p className="m-0 flex items-center gap-2 text-14 text-mist">
            <span className="text-caption">
              <Icon name="info" size={16} />
            </span>
            O risco é o padrão do tipo de investimento; dá para mudar na página da posição. Preço
            médio aparece só quando foi informado.
          </p>
        </CardBody>
      </Panel>
    );
  }
  const isMobile = variant === "mobile";
  return (
    <Panel className={cn("gap-3", isMobile && "p-4")}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2
            className={cn(
              "m-0 font-display leading-[1.25] font-bold",
              isMobile ? "text-18" : "text-20",
            )}
          >
            Posições
          </h2>
          <p className="m-0 text-13 text-mist">
            <CardNote>{positions.countLabel}</CardNote>
          </p>
        </div>
        <CardAction>
          <SeeAllLink count={positions.count} />
        </CardAction>
      </div>
      <CardBody className="grow gap-3">
        <PositionCards positions={positions} total={total} columns={isMobile ? 1 : 2} />
      </CardBody>
    </Panel>
  );
}

function SeeAllLink({ count }: { count: number }) {
  return (
    <Link href="/investimentos/posicoes" className={cn(panelLinkClass, "text-15")}>
      {count === 1 ? "Ver a posição" : `Ver as ${count}`}
      <Icon name="chevron-right" size={16} />
    </Link>
  );
}

/** Quem tem só bens ou alertas ainda não tem posições; os outros cards continuam na tela. */
function NoPositionsPanel({ variant }: { variant: Variant }) {
  return (
    <Panel className={cn("gap-3", variant === "mobile" && "p-4")}>
      <CardBody className="grow gap-3">
        <StateBlock
          icon="trending-up"
          title="Nenhum investimento ainda"
          action={
            <ButtonLink href="/investimentos/novo" variant="forest" size="md" className="text-15">
              <span>Adicionar investimento</span>
            </ButtonLink>
          }
        >
          Conecte o banco ou a corretora pelo Open Finance, ou cadastre à mão. A carteira é
          comparada com o seu perfil.
        </StateBlock>
      </CardBody>
    </Panel>
  );
}
