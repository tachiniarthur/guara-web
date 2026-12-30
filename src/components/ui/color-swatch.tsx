/** Quadradinho na cor de uma legenda (classe de ativo, categoria). */
export function ColorSwatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-[3px]"
      style={{ background: color }}
    />
  );
}
