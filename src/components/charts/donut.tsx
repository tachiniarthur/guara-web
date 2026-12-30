import type { ReactNode } from "react";

import { rem } from "@/lib/rem";

type DonutSegment = { value: number; color: string; title?: string };

type DonutProps = {
  segments: DonutSegment[];
  /** Lado em px. */
  size: number;
  /** Tamanho do viewBox, raio e espessura do anel. */
  box?: number;
  radius?: number;
  strokeWidth?: number;
  /** Respiro entre segmentos (em unidades do viewBox). */
  gap?: number;
  /** Cor do trilho por baixo dos segmentos (opcional). */
  track?: string;
  /** Rótulo acessível (sem ele a rosca é decorativa). */
  label?: string;
  /** Conteúdo no centro (ex.: "Saídas R$ 5.912"). */
  children?: ReactNode;
};

/** Menor arco desenhado: uma fatia menor que o respiro ainda aparece (e nunca fica negativa). */
const MIN_ARC = 0.5;

const arcLength = (length: number, gap: number) => Math.max(MIN_ARC, length - gap);

/** Rosca de participação, começando às 12h; fecha no sentido horário ao entrar. */
export function Donut({
  segments,
  size,
  box = 180,
  radius = 79,
  strokeWidth = 22,
  gap = 3,
  track,
  label,
  children,
}: DonutProps) {
  const visibleSegments = segments.filter((segment) => segment.value > 0);
  const total = visibleSegments.reduce((sum, s) => sum + s.value, 0);
  const circumference = 2 * Math.PI * radius;
  const lengths = visibleSegments.map((s) => (s.value / total) * circumference);
  const starts = lengths.map((_, i) => lengths.slice(0, i).reduce((sum, l) => sum + l, 0));
  const c = box / 2;

  return (
    <div className="relative shrink-0" style={{ width: rem(size), height: rem(size) }}>
      {/* A máscara fica no wrapper: o svg é girado −90° e a máscara começaria às 9h. */}
      <div className="size-full animate-sweep">
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${box} ${box}`}
          role={label ? "img" : undefined}
          aria-label={label}
          aria-hidden={label ? undefined : true}
          className="block -rotate-90"
        >
          {track && (
            <circle
              cx={c}
              cy={c}
              r={radius.toFixed(2)}
              fill="none"
              stroke={track}
              strokeWidth={strokeWidth}
            />
          )}
          {visibleSegments.map((segment, i) => (
            <circle
              key={i}
              cx={c}
              cy={c}
              r={radius.toFixed(2)}
              fill="none"
              stroke={segment.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${arcLength(lengths[i] ?? 0, gap).toFixed(2)} ${circumference.toFixed(2)}`}
              strokeDashoffset={(-(starts[i] ?? 0)).toFixed(2)}
            >
              {segment.title && <title>{segment.title}</title>}
            </circle>
          ))}
        </svg>
      </div>
      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {children}
        </div>
      )}
    </div>
  );
}
