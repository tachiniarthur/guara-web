import type { ReactNode } from "react";

import { ChartFit } from "@/components/charts/chart-fit";
import { ErrorBlock, StateSwap } from "@/components/states/state-block";
import { Panel, PanelHeader } from "@/components/ui/panel";

import type { FooterPart } from "../../spending-screen";
import { ChartLegend, type LegendItem } from "../chart-legend";

/** Card de um gráfico de Gastos: título, legenda, o gráfico na variante que cabe e o rodapé. */
export function ChartBlock({
  id,
  title,
  subtitle,
  legend,
  narrow,
  wide,
  footer,
  hasFailed,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  legend?: LegendItem[];
  narrow: ReactNode;
  wide: ReactNode;
  footer: FooterPart[];
  hasFailed: boolean;
}) {
  return (
    <Panel id={id}>
      <PanelHeader title={title} subtitle={subtitle} />
      <StateSwap replacement={hasFailed && <ErrorBlock />} className="grow gap-3.5">
        {legend && <ChartLegend items={legend} />}
        <div className="flex grow flex-col">
          <ChartFit className="grow" narrow={narrow} wide={wide} />
        </div>
        {footer.length > 0 && <ChartFooter parts={footer} />}
      </StateSwap>
    </Panel>
  );
}

/** Rodapé do gráfico, com os números em destaque. */
function ChartFooter({ parts }: { parts: FooterPart[] }) {
  return (
    <p className="m-0 text-13 leading-normal text-mist">
      {parts.map((part, index) =>
        part.isEmphasized ? (
          <strong key={index} className="text-sand">
            {part.text}
          </strong>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </p>
  );
}
