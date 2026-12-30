import { DetailList } from "@/components/ui/detail-list";
import { Note } from "@/components/ui/note";
import { Panel } from "@/components/ui/panel";
import { RiskBadge } from "@/components/ui/risk-badge";
import { StatTile } from "@/components/ui/stat-tile";
import { cn } from "@/lib/utils";

import { directionTextClass } from "../../components/position-parts";
import type { AssetPosition } from "../asset-screen";
import { ChangeText } from "./change-text";

/** Valor da posição, rentabilidade e os números do cadastro. */
export function PositionPanel({ position }: { position: AssetPosition }) {
  const { gain } = position;
  return (
    <Panel className="p-5">
      <div className="flex flex-col gap-1">
        <span className="text-14 text-mist">Valor da posição</span>
        <span className="font-display text-30 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
          {position.value.formatted}
        </span>
        {position.originalValue && (
          <span className="text-14 text-mist tabular-nums">{position.originalValue}</span>
        )}
        <span className="text-13 text-caption">{position.valuedLabel}</span>
      </div>
      {position.isValueStale && (
        <Note icon="alert-triangle" tone="warning">
          O valor foi informado há mais de 30 dias. Corrija com o valor de hoje para a carteira
          ficar certa.
        </Note>
      )}
      <div className="grid grid-cols-2 gap-2.5">
        <StatTile
          label="Rentabilidade"
          value={<ChangeText change={position.returnRate} />}
          hint="sobre o custo"
        />
        <StatTile
          label="Ganho"
          value={gain.formatted}
          valueClassName={cn("text-17", directionTextClass(gain.direction))}
          hint={`custo ${position.cost.formatted}`}
        />
      </div>
      <DetailList items={getRecordItems(position)} />
    </Panel>
  );
}

/** O cadastro da posição; o que ela não tem (quantidade, bolsa) não aparece. */
function getRecordItems(position: AssetPosition) {
  const optional = [
    { label: "Quantidade", value: position.quantity },
    { label: "Preço médio", value: position.averagePrice },
    { label: "Cotação", value: position.price },
    { label: "Bolsa", value: position.exchangeLabel },
  ];
  return [
    { label: "Classe", value: position.assetClassLabel },
    { label: "Tipo", value: position.instrumentLabel },
    { label: "Risco", value: <RiskBadge risk={position.risk} label={position.riskLabel} /> },
    { label: "% da carteira", value: position.share.formatted },
    ...optional.filter(({ value }) => value !== null),
    { label: "Origem", value: position.originLabel },
  ];
}
