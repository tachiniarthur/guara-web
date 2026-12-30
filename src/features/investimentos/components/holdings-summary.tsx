import { ColorSwatch } from "@/components/ui/color-swatch";
import { DetailList } from "@/components/ui/detail-list";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";
import { barWidth } from "@/lib/bar-width";

import type { PositionsScreenData } from "../positions-screen";

/** Desktop: total com a divisão por classe, as classes e as origens das posições. */
export function HoldingsSummary({ data }: { data: PositionsScreenData }) {
  return (
    <div className="hidden grid-cols-3 items-stretch gap-5 @desk:grid">
      <TotalPanel data={data} />
      <Panel className="p-6">
        <PanelHeader
          title="Por classe"
          subtitle={data.classCountLabel}
          titleClassName="text-19 tracking-normal"
        />
        <ul className="m-0 flex list-none flex-col p-0">
          {data.classes.map(({ assetClass, label, total, share }) => (
            <li
              key={assetClass}
              className="flex items-center gap-3 border-b border-line py-3 last:border-b-0"
            >
              <ColorSwatch color={ASSET_CLASS_COLORS[assetClass]} />
              <span className="min-w-0 grow leading-[1.35] font-medium">{label}</span>
              <span className="flex shrink-0 flex-col items-end leading-[1.35]">
                <span className="font-bold whitespace-nowrap tabular-nums">{total.formatted}</span>
                <span className="text-12 whitespace-nowrap text-caption">{share.formatted}</span>
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel className="p-6">
        <PanelHeader title="Por origem" titleClassName="text-19 tracking-normal" />
        <DetailList items={data.byOrigin} />
        <div className="flex items-start gap-2.5 rounded-[0.875rem] bg-shade px-3.5 py-3 text-13 leading-normal">
          <span className="mt-px text-mist">
            <Icon name="info-lg" size={16} />
          </span>
          <span>
            Clique no selo de risco para ajustar. O risco é o padrão do tipo de investimento e a
            mudança vale só para a sua carteira.
          </span>
        </div>
      </Panel>
    </div>
  );
}

function TotalPanel({
  data: { classes, total, countLabel, updatedLabel, unvaluedNote },
}: {
  data: PositionsScreenData;
}) {
  const division = classes.map(({ label, share }) => `${label.toLowerCase()} ${share.formatted}`);
  return (
    <Panel className="gap-2.5 p-6">
      <span className="text-14 text-mist">Total da carteira</span>
      <span className="font-display text-38 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
        {total.formatted}
      </span>
      <span className="text-14 text-mist">
        {countLabel} · {updatedLabel}
      </span>
      <div
        role="img"
        aria-label={`Divisão por classe: ${division.join(", ")}`}
        className="flex gap-0.5 overflow-hidden rounded-md"
      >
        {classes.map(({ assetClass, share }) => (
          <span
            key={assetClass}
            className="h-3"
            style={{
              width: barWidth(share.value ?? 0),
              backgroundColor: ASSET_CLASS_COLORS[assetClass],
            }}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2">
        {classes.map(({ assetClass, label, share }) => (
          <span key={assetClass} className="inline-flex items-center gap-1.5 text-13 text-mist">
            <ColorSwatch color={ASSET_CLASS_COLORS[assetClass]} />
            {`${label} ${share.formatted}`}
          </span>
        ))}
      </div>
      {unvaluedNote && <span className="text-13 text-caption">{unvaluedNote}</span>}
    </Panel>
  );
}
