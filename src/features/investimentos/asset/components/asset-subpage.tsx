import type { ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";

import { positionHref } from "../../position-href";

type AssetSubpageProps = {
  id: string;
  /** `undefined` enquanto a posição carrega. */
  name: string | undefined;
  /** Título no topo do celular. */
  mobileTitle: string;
  /** O nome da tela no caminho. */
  crumb: string;
  heading: string;
  subtitle: string | undefined;
  isLoading: boolean;
  hasFailed: boolean;
  children: ReactNode;
};

/** Moldura das telas dentro da página do ativo (gráfico, proventos, detalhes). */
export function AssetSubpage({
  id,
  name,
  mobileTitle,
  crumb,
  heading,
  subtitle,
  isLoading,
  hasFailed,
  children,
}: AssetSubpageProps) {
  const back = positionHref(id);
  const assetName = name ?? "Ativo";
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title={mobileTitle} subtitle={assetName} back={back} balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[
          { label: "Investimentos", href: "/investimentos" },
          { label: assetName, href: back },
          { label: crumb },
        ]}
      />
      {!hasFailed && isLoading && <LoadingStatus />}
      <Skeleton active={!hasFailed && name === undefined}>
        <DetailHeader title={heading} subtitle={subtitle} />
      </Skeleton>
      {hasFailed ? <ErrorBlock /> : <Skeleton active={isLoading}>{children}</Skeleton>}
    </Page>
  );
}
