import Link from "next/link";

import { CompactStateBlock } from "@/components/states/state-block";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";

/** A cotação, o desempenho e os proventos são recurso do plano. */
export function MarketPlanNote() {
  return (
    <Panel className="p-5">
      <PanelHeader title="Cotação e desempenho" titleClassName="text-18 tracking-normal" />
      <p className="m-0 text-14 leading-[1.55] text-mist">
        O gráfico, o desempenho e os proventos do ativo fazem parte de outro plano. A sua posição
        continua aqui.
      </p>
      <Link href="/perfil/planos" className={panelLinkClass}>
        Ver planos
        <Icon name="chevron-right" size={16} />
      </Link>
    </Panel>
  );
}

/** Falha da fonte de dados de mercado: a posição continua na tela. */
export function MarketErrorPanel() {
  return (
    <Panel className="p-5">
      <CompactStateBlock icon="alert-triangle" title="Não deu para carregar a cotação">
        A posição continua certa. Tente de novo em instantes.
      </CompactStateBlock>
    </Panel>
  );
}
