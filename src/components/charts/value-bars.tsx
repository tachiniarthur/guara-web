import { buildAfter, buildBar } from "./primitives";

export type ValueBar = { label: string; value: number; display: string; color: string };

/** Espaço do mês embaixo das barras e do valor em cima da maior. */
const LABEL_HEIGHT = 22;
const VALUE_HEIGHT = 31;
const SIDE_PADDING = 8;
/** Parte de cada coluna que a barra ocupa. */
const BAR_RATIO = 0.62;

/**
 * Barras verticais simples com o valor em cima e o mês embaixo (histórico de um teto ou de uma
 * assinatura). O tamanho do viewBox muda por formato; a escala segue o maior valor.
 */
export function ValueBars({
  items,
  width,
  height,
  label,
}: {
  items: ValueBar[];
  /** Tamanho do viewBox. */
  width: number;
  height: number;
  label: string;
}) {
  const base = height - LABEL_HEIGHT;
  const highest = Math.max(...items.map((item) => item.value), 0);
  const scale = highest > 0 ? (base - VALUE_HEIGHT) / highest : 0;
  const slot = (width - 2 * SIDE_PADDING) / items.length;
  const barWidth = slot * BAR_RATIO;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full"
    >
      {items.map((item, index) => {
        const centerX = SIDE_PADDING + slot * (index + 0.5);
        const barHeight = Math.max(item.value, 0) * scale;
        return (
          <g key={item.label}>
            <rect
              x={(centerX - barWidth / 2).toFixed(1)}
              y={(base - barHeight).toFixed(1)}
              width={barWidth.toFixed(1)}
              height={barHeight.toFixed(1)}
              rx="5"
              fill={item.color}
              {...buildBar(index)}
            />
            <text
              {...buildAfter}
              x={centerX.toFixed(1)}
              y={(base - barHeight - 4).toFixed(1)}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#F2EFE6"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {item.display}
            </text>
            <text
              x={centerX.toFixed(1)}
              y={base + 16}
              textAnchor="middle"
              fontSize="10"
              fill="#93A198"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
