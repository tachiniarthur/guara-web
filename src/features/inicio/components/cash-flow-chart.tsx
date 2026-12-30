"use client";

import { ChartBox } from "@/components/charts/chart-box";
import { ChartInspector, InspectorLayer, type InspectPoint } from "@/components/charts/inspector";
import { formatCurrency } from "@/lib/format";
import { capitalize, MONTHS } from "@/lib/live-format";

import type { HomeCashFlow } from "../home-screen";

/** Área do gráfico em unidades do viewBox (no tamanho natural do design). */
const X0 = 52;
const Y_TOP = 14;
/**
 * Tamanho natural do viewBox: largo (rótulos à direita) e compacto (legenda fora). Os dois se
 * desenham na largura de verdade (1 unidade = 1 px), com o texto sempre no tamanho de leitura.
 */
const WIDE = { width: 660, height: 170 } as const;
const COMPACT = { width: 320, height: 170 } as const;
/** Espaço à direita da área para os rótulos (largo) e a borda (compacto). */
const WIDE_LABELS = 150;
/** Distância mínima entre os rótulos de entradas e saídas (uma linha de texto). */
const LABEL_GAP = 17;
const INCOME_COLOR = "#6DB3EC";
const SPENT_COLOR = "#E0935A";

const FONT = "var(--font-figtree), Figtree, system-ui, sans-serif";

const CENTS_PER_THOUSAND = 100_000;

/** Escala do eixo: o maior valor arredondado para cima em milhares pares. */
export function valueAxis(highestCents: number) {
  const thousands = Math.max(2, Math.ceil(highestCents / CENTS_PER_THOUSAND / 2) * 2);
  return {
    maxCents: thousands * CENTS_PER_THOUSAND,
    ticks: [0, thousands / 2, thousands].map((value) => ({
      cents: value * CENTS_PER_THOUSAND,
      label: `${value} mil`,
    })),
  };
}

function scale(pointCount: number, maxCents: number, x1: number, y0: number) {
  const step = (x1 - X0) / (pointCount - 1);
  return {
    x: (point: number) => X0 + (point - 1) * step,
    y: (cents: number) => y0 - (cents / maxCents) * (y0 - Y_TOP),
  };
}

/**
 * Altura (y) dos rótulos de entradas e saídas à direita: no ponto de cada linha, afastados quando
 * os valores são parecidos (com espaço para a "previsão" embaixo do de saídas).
 */
export function endLabels(income: number, spent: number, note: boolean) {
  if (income <= spent) {
    // Entradas em cima: a nota da previsão fica embaixo das saídas, sem conflito.
    if (spent - income >= LABEL_GAP) return { income, spent };
    const mid = (income + spent) / 2;
    return { income: mid - LABEL_GAP / 2, spent: mid + LABEL_GAP / 2 };
  }
  // Saídas em cima: a nota fica entre as duas.
  const need = LABEL_GAP + (note ? 16 : 0);
  if (income - spent >= need) return { income, spent };
  const mid = (income + spent) / 2;
  return { spent: mid - need / 2, income: mid + need / 2 };
}

/** Linha em degraus: cada dia é um patamar até o próximo lançamento. */
function stepPath(values: number[], x: (d: number) => number, y: (v: number) => number) {
  return values
    .map((value, i) =>
      i === 0
        ? `M${x(1).toFixed(1)},${y(value).toFixed(1)}`
        : `H${x(i + 1).toFixed(1)} V${y(value).toFixed(1)}`,
    )
    .join(" ");
}

/** Marcas do eixo: dias 1, 10 e 20 no mês; jan, abr, jul e out no ano. Sempre o fim e o atual. */
export function axisTicks(period: HomeCashFlow["period"], total: number, current: number) {
  const base = period === "year" ? [1, 4, 7, 10] : [1, 10, 20];
  return [...new Set([...base, current, total])].sort((a, b) => a - b);
}

/**
 * Entradas e saídas acumuladas no mês (dia a dia) ou no ano (mês a mês), com o tracejado até o fim.
 * "wide": rótulos à direita (bloco largo) · "compact": legenda fora (celular e bloco estreito).
 * Ocupa a largura e a altura do bloco (o largo alarga sem aumentar o texto).
 */
export function CashFlowChart({
  variant,
  data,
}: {
  variant: "wide" | "compact";
  data: HomeCashFlow;
}) {
  const natural = variant === "compact" ? COMPACT : WIDE;
  return (
    <ChartBox
      width={natural.width}
      height={natural.height}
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
  variant: "wide" | "compact";
  data: HomeCashFlow;
  size: { width: number; height: number };
}) {
  const { pointCount, currentPoint, projectedSpentCents } = data;
  const income = data.accumulatedIncomeCents;
  const spent = data.accumulatedSpentCents;
  const isYear = data.period === "year";
  const lastIncome = income.at(-1) ?? 0;
  const lastSpent = spent.at(-1) ?? 0;
  // Sem previsão (sem teto total), a linha de saídas segue reta até o fim do mês.
  const finalSpent = projectedSpentCents ?? lastSpent;
  const axis = valueAxis(Math.max(lastIncome, lastSpent, finalSpent));
  const compact = variant === "compact";
  const extra = size.height - (compact ? COMPACT.height : WIDE.height);
  const X1 = compact ? size.width - 16 : size.width - WIDE_LABELS;
  const Y0 = 140 + extra;
  const { x, y } = scale(pointCount, axis.maxCents, X1, Y0);
  const fontSize = 12;
  const currentX = x(currentPoint);
  // Pílula "Sobrou" à esquerda de hoje; no começo do mês, encosta no início do gráfico.
  const pillLeft = (width: number) => Math.max(4, currentX - width - 10);
  const PILL = { width: 140, height: 30, font: 13, rx: 15 };
  // A pílula fica no vão entre as duas linhas em "hoje" (é o que sobrou), centrada no dia; vão
  // estreito demais, acima da linha de cima. Nunca em cima de uma linha ou de um rótulo.
  const gapTop = Math.min(y(lastIncome), y(lastSpent));
  const gapBottom = Math.max(y(lastIncome), y(lastSpent));
  const pill =
    gapBottom - gapTop >= PILL.height + 12
      ? {
          x: Math.min(Math.max(X0 + 4, currentX - PILL.width / 2), X1 - PILL.width),
          y: (gapTop + gapBottom) / 2 - PILL.height / 2,
        }
      : {
          x: Math.max(X0 + 4, pillLeft(PILL.width)),
          // Acima da linha de cima; sem espaço lá (linha no topo), abaixo da de baixo.
          y:
            gapTop - PILL.height - 6 >= Y_TOP
              ? gapTop - PILL.height - 6
              : Math.min(gapBottom + 6, Y0 - PILL.height - 4),
        };
  const labels = endLabels(y(lastIncome) + 5, y(finalSpent) + 5, data.projectedSpentCents !== null);

  // Área entre as duas linhas (sobra acumulada).
  const top = income.flatMap((v, i) => [
    [x(i + 1), y(v)],
    [x(i + 2 > currentPoint ? currentPoint : i + 2), y(v)],
  ]);
  const bottom = spent
    .flatMap((v, i) => [
      [x(i + 1), y(v)],
      [x(i + 2 > currentPoint ? currentPoint : i + 2), y(v)],
    ])
    .reverse();
  const area = [...top, ...bottom]
    .map(([px, py]) => `${px!.toFixed(1)},${py!.toFixed(1)}`)
    .join(" ");

  // Marca que encostaria na de hoje sai (a de hoje fica); no ano, também o mês vizinho ("set out").
  const ticks = axisTicks(data.period, pointCount, currentPoint).filter(
    (point) =>
      point === currentPoint ||
      (Math.abs(x(point) - currentX) >= 24 && (!isYear || Math.abs(point - currentPoint) >= 2)),
  );
  // No ano, o eixo mostra os meses ("jan"); no mês, os dias e "hoje".
  const tickLabel = (point: number) =>
    isYear ? MONTHS[point - 1]!.slice(0, 3) : point === currentPoint ? "hoje" : String(point);
  // Leitura ponto a ponto (até hoje): entradas e saídas acumuladas.
  const points: InspectPoint[] = income.map((incomeAtPoint, i) => {
    const spentAtPoint = spent[i] ?? 0;
    const month = capitalize(MONTHS[i] ?? "");
    return {
      x: x(i + 1),
      title: isYear
        ? i + 1 === currentPoint
          ? `${month}, até hoje`
          : `Até ${month.toLowerCase()}`
        : i + 1 === currentPoint
          ? `Hoje, dia ${currentPoint}`
          : `Dia ${i + 1}`,
      rows: [
        {
          label: "Entradas",
          value: formatCurrency(incomeAtPoint),
          color: INCOME_COLOR,
          y: y(incomeAtPoint),
        },
        {
          label: "Saídas",
          value: formatCurrency(spentAtPoint),
          color: SPENT_COLOR,
          y: y(spentAtPoint),
        },
      ],
    };
  });

  return (
    <ChartInspector
      className="size-full"
      points={points}
      label={isYear ? "Entradas e saídas do ano, mês a mês" : "Entradas e saídas do mês, dia a dia"}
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
        {axis.ticks.map((tick) => (
          <g key={tick.cents}>
            <line
              x1={X0}
              x2={X1}
              y1={y(tick.cents)}
              y2={y(tick.cents)}
              stroke="#25322B"
              strokeDasharray="3 5"
            />
            <text x={42} y={y(tick.cents) + 4} textAnchor="end" fontSize={fontSize} fill="#93A198">
              {tick.label}
            </text>
          </g>
        ))}
        <polygon points={area} fill={INCOME_COLOR} fillOpacity=".14" />
        <path
          d={stepPath(income, x, y)}
          fill="none"
          stroke={INCOME_COLOR}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d={stepPath(spent, x, y)}
          fill="none"
          stroke={SPENT_COLOR}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d={`M${currentX.toFixed(1)},${y(lastIncome).toFixed(1)} H${X1}`}
          stroke={INCOME_COLOR}
          strokeWidth="2.5"
          strokeDasharray="6 6"
          fill="none"
        />
        <path
          d={`M${currentX.toFixed(1)},${y(lastSpent).toFixed(1)} L${X1},${y(finalSpent).toFixed(1)}`}
          stroke={SPENT_COLOR}
          strokeWidth="2.5"
          strokeDasharray="6 6"
          fill="none"
        />
        {!compact && (
          <>
            <text x={X1 + 10} y={labels.income} fontSize="13" fontWeight="800" fill={INCOME_COLOR}>
              Entradas {formatCurrency(lastIncome).replace(/,\d{2}$/, "")}
            </text>
            <text x={X1 + 10} y={labels.spent} fontSize="13" fontWeight="800" fill={SPENT_COLOR}>
              Saídas {formatCurrency(finalSpent).replace(/,\d{2}$/, "")}
            </text>
            {data.projectedSpentCents !== null && (
              <text x={X1 + 10} y={labels.spent + 16} fontSize="12" fill="#93A198">
                previsão até dia {pointCount}
              </text>
            )}
          </>
        )}
        <rect
          x={pill.x}
          y={pill.y}
          width={PILL.width}
          height={PILL.height}
          rx={PILL.rx}
          fill="#F2EFE6"
        />
        <text
          x={pill.x + PILL.width / 2}
          y={pill.y + PILL.height / 2 + PILL.font * 0.36}
          textAnchor="middle"
          fontSize={PILL.font}
          fontWeight="800"
          fill="#0B110E"
        >
          Sobrou {data.balance.formatted}
        </text>
        <line x1={X0} x2={X1} y1={Y0} y2={Y0} stroke="#34443B" />
        {ticks.map((point) => (
          <text
            key={point}
            x={x(point)}
            y={164 + extra}
            textAnchor="middle"
            fontSize={fontSize}
            fill={point === currentPoint ? "#F2EFE6" : "#93A198"}
            fontWeight={point === currentPoint ? 800 : 400}
          >
            {tickLabel(point)}
          </text>
        ))}
        <InspectorLayer x0={X0 - 8} x1={X1} top={Y_TOP - 6} bottom={Y0} />
      </svg>
    </ChartInspector>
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
