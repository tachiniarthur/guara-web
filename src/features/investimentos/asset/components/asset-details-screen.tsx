"use client";

import { DetailList } from "@/components/ui/detail-list";
import { Panel, PanelHeader } from "@/components/ui/panel";

import { PLACEHOLDER_DETAILS } from "../asset-placeholders";
import { useAssetDetails } from "../asset-screen";
import { AssetSubpage } from "./asset-subpage";

/** Mais detalhes do ativo: Identificação, Negociação, Custos e Risco, só com o que há de dado. */
export function AssetDetailsScreen({ id }: { id: string }) {
  const { details, hasFailed } = useAssetDetails(id);
  const { sections, sourceNote } = details ?? PLACEHOLDER_DETAILS;
  return (
    <AssetSubpage
      id={id}
      name={details?.name}
      mobileTitle="Detalhes do ativo"
      crumb="Mais detalhes"
      heading={`Detalhes de ${details?.name ?? "Ativo"}`}
      subtitle={details?.description}
      isLoading={!details}
      hasFailed={hasFailed}
    >
      <div className="grid grid-cols-1 items-start gap-4 @tab:grid-cols-2 @desk:grid-cols-4 @desk:gap-5">
        {sections.map(({ title, items }) => (
          <Panel key={title} className="p-4.5">
            <PanelHeader title={title} titleClassName="text-17 tracking-normal" />
            <DetailList items={items} />
          </Panel>
        ))}
      </div>
      <p className="m-0 text-13 leading-[1.55] text-caption">
        {sourceNote} Taxas de administração e de corretagem, descrição da empresa e indicadores por
        período entram aqui quando a fonte de dados trouxer.
      </p>
    </AssetSubpage>
  );
}
