/** Rótulo de um marcador: o ponto a que ele se prende e o tamanho do texto. */
export type LabelAnchor = {
  id: string;
  x: number;
  y: number;
  isVisible: boolean;
  opacity: number;
  isSelected: boolean;
  /** Lado preferido em relação ao ponto: países acima, satélite abaixo. */
  prefers: "above" | "below";
};
type LabelSize = { width: number; height: number };
type Rect = { left: number; top: number; right: number; bottom: number };

/** Entre o ponto e o rótulo. */
const POINT_GAP = 12;
/** Folga entre dois rótulos. */
const LABEL_GAP = 4;

/**
 * Posiciona os rótulos sem sobreposição: o selecionado primeiro, depois os outros na ordem
 * recebida. Cada um tenta o lado preferido do ponto e depois o oposto; se nenhum couber, ele fica
 * fora do resultado até abrir espaço (o selecionado nunca fica fora).
 */
export function placeLabels(
  labels: LabelAnchor[],
  measure: (id: string) => LabelSize,
): Map<string, { left: number; top: number }> {
  const placed = new Map<string, Rect>();
  const visible = labels.filter((label) => label.isVisible);
  const ordered = [
    ...visible.filter((label) => label.isSelected),
    ...visible.filter((label) => !label.isSelected),
  ];
  for (const label of ordered) {
    const size = measure(label.id);
    const above = toRect(label, label.y - POINT_GAP - size.height, size);
    const below = toRect(label, label.y + POINT_GAP, size);
    const [preferred, opposite] = label.prefers === "above" ? [above, below] : [below, above];
    const others = [...placed.values()];
    const rect =
      [preferred, opposite].find((candidate) =>
        others.every((other) => !touches(candidate, other)),
      ) ?? (label.isSelected ? preferred : null);
    if (rect) placed.set(label.id, rect);
  }
  return placed;
}

function toRect({ x }: LabelAnchor, top: number, { width, height }: LabelSize): Rect {
  return { left: x - width / 2, top, right: x + width / 2, bottom: top + height };
}

function touches(a: Rect, b: Rect): boolean {
  return (
    a.right + LABEL_GAP > b.left &&
    a.left - LABEL_GAP < b.right &&
    a.bottom + LABEL_GAP > b.top &&
    a.top - LABEL_GAP < b.bottom
  );
}
