import { chartColors } from "@/components/charts/primitives";

export type ReportChartVariant = "desktop" | "tablet" | "mobile";

const BOXES: Record<ReportChartVariant, { width: number; height: number; font: number }> = {
  desktop: { width: 900, height: 320, font: 12 },
  tablet: { width: 700, height: 280, font: 12 },
  mobile: { width: 340, height: 240, font: 11 },
};

/** Início da área do gráfico: à esquerda ficam os rótulos do eixo. */
export const CHART_LEFT = 52;
export const CHART_TOP = 40;
const AXIS_LABEL_X = 44;

/** As medidas de um gráfico do Relatório na variante que cabe. */
export function getChartFrame(variant: ReportChartVariant) {
  const box = BOXES[variant];
  return { ...box, right: box.width - 16, bottom: box.height - 34, axisY: box.height - 10 };
}

export function GridLine({
  y,
  right,
  label,
  font,
  solid,
}: {
  y: number;
  right: number;
  label: string;
  font: number;
  solid?: boolean;
}) {
  return (
    <>
      <line
        x1={CHART_LEFT}
        x2={right}
        y1={y.toFixed(1)}
        y2={y.toFixed(1)}
        stroke={solid ? chartColors.axis : chartColors.grid}
        strokeDasharray={solid ? "0" : "2 4"}
      />
      <text
        x={AXIS_LABEL_X}
        y={(y + 4).toFixed(1)}
        textAnchor="end"
        fontSize={font}
        fill={chartColors.label}
      >
        {label}
      </text>
    </>
  );
}
