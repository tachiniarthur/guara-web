"use client";

import { useTweenNumber } from "@/hooks/use-tween";

/** Percentual que anda até o valor novo quando o perfil muda (em vez de pular). */
export function TweenPercent({
  percent,
}: {
  percent: { value: number | null; formatted: string };
}) {
  const target = percent.value ?? 0;
  const shown = useTweenNumber(target);
  return shown === target ? percent.formatted : `${shown}%`;
}

/** Diferença em pontos entre dois perfis ("+5%", "−10%", "igual"), andando com os números. */
export function TweenDifference({ points }: { points: number }) {
  const shown = useTweenNumber(points);
  if (shown === 0) return "igual";
  return `${shown > 0 ? "+" : "−"}${Math.abs(shown).toLocaleString("pt-BR")}%`;
}
