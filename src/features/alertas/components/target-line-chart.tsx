import { chartColors } from "@/components/charts/primitives";

import type { PriceAlertScreenData } from "../alerts-screen";
import { dateTickIndexes, priceAxisLabel, priceRange } from "../price-scale";

type ChartPrice = PriceAlertScreenData["history"]["prices"][number];

const chartSizes = {
  narrow: { width: 340, height: 170, plotTop: 30.9, plotBottom: 135.5, areaBottom: 146 },
  wide: { width: 700, height: 230, plotTop: 40.2, plotBottom: 190.9, areaBottom: 206 },
} as const;

const AXIS_WIDTH = 52;
const RIGHT_PADDING = 10;
const textStyle = { fontSize: 10, style: { fontFamily: "var(--font-sans)" } } as const;

const fixed = (value: number) => value.toFixed(1);

/** Preço dos últimos 30 dias com a linha tracejada do alvo (detalhe de um alerta de preço). */
export function TargetLineChart({
  prices,
  target,
  currency,
  label,
  variant,
}: {
  prices: ChartPrice[];
  target: { cents: number; label: string };
  currency: string;
  label: string;
  variant: keyof typeof chartSizes;
}) {
  const { width, height, plotTop, plotBottom, areaBottom } = chartSizes[variant];
  const right = width - RIGHT_PADDING;
  const last = prices.length - 1;
  const { low, high } = priceRange([target.cents, ...prices.map((price) => price.closeCents)]);
  // Um preço só fica na ponta direita, onde está o "agora".
  const toX = (index: number) =>
    last > 0 ? AXIS_WIDTH + (index * (right - AXIS_WIDTH)) / last : right;
  const toY = (cents: number) =>
    plotBottom - ((cents - low) / (high - low)) * (plotBottom - plotTop);
  const line = prices
    .map(
      (price, index) => `${index ? "L" : "M"}${fixed(toX(index))},${fixed(toY(price.closeCents))}`,
    )
    .join(" ");
  const lastPrice = prices[last];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full animate-reveal-x"
    >
      {[low, (low + high) / 2, high].map((cents) => (
        <g key={cents}>
          <line
            x1={AXIS_WIDTH}
            x2={right}
            y1={fixed(toY(cents))}
            y2={fixed(toY(cents))}
            stroke={chartColors.grid}
          />
          <text
            x={AXIS_WIDTH - 6}
            y={fixed(toY(cents) + 4)}
            textAnchor="end"
            fill={chartColors.label}
            {...textStyle}
          >
            {priceAxisLabel(cents, currency)}
          </text>
        </g>
      ))}
      <TargetLine y={toY(target.cents)} right={right} label={target.label} />
      {lastPrice && (
        <>
          {last > 0 && (
            <path
              d={`${line} L${fixed(right)},${areaBottom} L${AXIS_WIDTH},${areaBottom} Z`}
              fill={chartColors.tucano}
              opacity=".12"
            />
          )}
          <path
            d={line}
            fill="none"
            stroke={chartColors.tucano}
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle
            cx={fixed(toX(last))}
            cy={fixed(toY(lastPrice.closeCents))}
            r="3.5"
            fill={chartColors.tucano}
          />
        </>
      )}
      {dateTickIndexes(prices.length).map((index) => (
        <text
          key={index}
          x={fixed(toX(index))}
          y={height - 6}
          textAnchor={dateAnchor(index, last)}
          fill={chartColors.label}
          {...textStyle}
        >
          {prices[index]?.label}
        </text>
      ))}
    </svg>
  );
}

function TargetLine({ y, right, label }: { y: number; right: number; label: string }) {
  return (
    <>
      <line
        x1={AXIS_WIDTH}
        x2={right}
        y1={fixed(y)}
        y2={fixed(y)}
        stroke={chartColors.folha}
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />
      <text
        x={right}
        y={fixed(y - 5)}
        textAnchor="end"
        fontWeight="700"
        fill={chartColors.folha}
        {...textStyle}
      >
        {label}
      </text>
    </>
  );
}

/** As datas das pontas não passam da área do gráfico. */
function dateAnchor(index: number, last: number) {
  if (index === last) return "end";
  return index === 0 ? "start" : "middle";
}
