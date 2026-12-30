"use client";

import { ChartBox } from "@/components/charts/chart-box";
import { ChartInspector, InspectorLayer } from "@/components/charts/inspector";
import { chartColors } from "@/components/charts/primitives";

import {
  INCOME_COLOR,
  NATURAL_SIZE,
  PILL,
  SPENT_COLOR,
  getCashFlowLayout,
  type CashFlowVariant,
} from "../cash-flow-layout";
import type { HomeCashFlow } from "../home-screen";

const FONT = "var(--font-figtree), Figtree, system-ui, sans-serif";

/**
 * Entradas e saídas acumuladas no mês (dia a dia) ou no ano (mês a mês), com o tracejado até o fim.
 * "wide": rótulos à direita (bloco largo) · "compact": legenda fora (celular e bloco estreito).
 * Ocupa a largura e a altura do bloco (o largo alarga sem aumentar o texto).
 */
export function CashFlowChart({ variant, data }: { variant: CashFlowVariant; data: HomeCashFlow }) {
  return (
    <ChartBox
      {...NATURAL_SIZE[variant]}
      stretchX
      // O largo aparece a partir de 480 px (ChartFit): daí para cima, texto em tamanho real.
      minWidth={variant === "wide" ? 480 : 260}
    >
      {(size) => <CashFlowSvg variant={variant} data={data} size={size} />}
    </ChartBox>
  );
}

function CashFlowSvg({
  variant,
  data,
  size,
}: {
  variant: CashFlowVariant;
  data: HomeCashFlow;
  size: { width: number; height: number };
}) {
  const layout = getCashFlowLayout(data, variant, size);
  const { plot } = layout;
  return (
    <ChartInspector
      className="size-full"
      points={layout.points}
      label={
        data.period === "year"
          ? "Entradas e saídas do ano, mês a mês"
          : "Entradas e saídas do mês, dia a dia"
      }
    >
      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${size.width} ${size.height}`}
        role="img"
        aria-label={data.description}
        className="block animate-reveal-x"
        fontFamily={FONT}
      >
        <ValueGrid layout={layout} />
        <polygon points={layout.leftoverArea} fill={INCOME_COLOR} fillOpacity=".14" />
        <SeriesLine
          path={layout.incomePath}
          forecastPath={layout.incomeForecastPath}
          color={INCOME_COLOR}
        />
        <SeriesLine
          path={layout.spentPath}
          forecastPath={layout.spentForecastPath}
          color={SPENT_COLOR}
        />
        {variant === "wide" && <EndLabels layout={layout} data={data} />}
        <BalancePill {...layout.pill} label={data.balanceLabel} />
        <PointAxis layout={layout} />
        <InspectorLayer
          x0={plot.left - 8}
          x1={plot.right}
          top={plot.top - 6}
          bottom={plot.bottom}
        />
      </svg>
    </ChartInspector>
  );
}

type Layout = ReturnType<typeof getCashFlowLayout>;

/** Linhas de grade com o valor à esquerda. */
function ValueGrid({ layout: { plot, valueTicks } }: { layout: Layout }) {
  return valueTicks.map((tick) => (
    <g key={tick.cents}>
      <line
        x1={plot.left}
        x2={plot.right}
        y1={tick.y}
        y2={tick.y}
        stroke={chartColors.grid}
        strokeDasharray="3 5"
      />
      <text
        x={plot.left - 10}
        y={tick.y + 4}
        textAnchor="end"
        fontSize="12"
        fill={chartColors.label}
      >
        {tick.label}
      </text>
    </g>
  ));
}

/** Uma série: em degraus até hoje e tracejada até o fim do período. */
function SeriesLine({
  path,
  forecastPath,
  color,
}: {
  path: string;
  forecastPath: string;
  color: string;
}) {
  return (
    <>
      <path d={path} fill="none" stroke={color} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={forecastPath} fill="none" stroke={color} strokeWidth="2.5" strokeDasharray="6 6" />
    </>
  );
}

/** Nome e valor de cada linha, à direita do gráfico largo. */
function EndLabels({ layout: { endLabels }, data }: { layout: Layout; data: HomeCashFlow }) {
  return (
    <>
      <text x={endLabels.x} y={endLabels.income} fontSize="13" fontWeight="800" fill={INCOME_COLOR}>
        {endLabels.incomeText}
      </text>
      <text x={endLabels.x} y={endLabels.spent} fontSize="13" fontWeight="800" fill={SPENT_COLOR}>
        {endLabels.spentText}
      </text>
      {data.projectedSpentCents !== null && (
        <text x={endLabels.x} y={endLabels.spent + 16} fontSize="12" fill={chartColors.label}>
          previsão até dia {data.pointCount}
        </text>
      )}
    </>
  );
}

function BalancePill({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <>
      <rect
        x={x}
        y={y}
        width={PILL.width}
        height={PILL.height}
        rx={PILL.height / 2}
        fill={chartColors.sand}
      />
      <text
        x={x + PILL.width / 2}
        y={y + PILL.height / 2 + 4.68}
        textAnchor="middle"
        fontSize="13"
        fontWeight="800"
        fill={chartColors.canvas}
      >
        {label}
      </text>
    </>
  );
}

/** Linha de base com os dias ou os meses; o atual em destaque. */
function PointAxis({ layout: { plot, pointTicks, tickLabelY } }: { layout: Layout }) {
  return (
    <>
      <line
        x1={plot.left}
        x2={plot.right}
        y1={plot.bottom}
        y2={plot.bottom}
        stroke={chartColors.axis}
      />
      {pointTicks.map((tick) => (
        <text
          key={tick.label}
          x={tick.x}
          y={tickLabelY}
          textAnchor="middle"
          fontSize="12"
          fill={tick.isCurrent ? chartColors.sand : chartColors.label}
          fontWeight={tick.isCurrent ? 800 : 400}
        >
          {tick.label}
        </text>
      ))}
    </>
  );
}

/** Legenda do gráfico compacto. */
export function CashFlowLegend({ data }: { data: HomeCashFlow }) {
  return (
    <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-12 text-mist">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-[3px] w-3.5 rounded-xs bg-arara" />
        Entradas
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-[3px] w-3.5 rounded-xs bg-[#E0935A]" />
        Saídas
      </span>
      {data.projectedSpentCents !== null && (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="w-3.5 border-t-2 border-dashed border-caption" />
          Previsão até dia {data.pointCount}
        </span>
      )}
    </div>
  );
}
