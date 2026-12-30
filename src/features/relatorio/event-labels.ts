import { textWidth } from "@/components/charts/primitives";

/** Alturas possíveis dos nomes dos movimentos, acima da linha do saldo. */
const LABEL_ROWS = [26, 46];
/** Perto das bordas o nome cresce para dentro, para não sair do gráfico. */
const EDGE_DISTANCE = 70;
const LABEL_GAP = 8;

export type LabelAnchor = "start" | "middle" | "end";
export type EventLabel = { anchor: LabelAnchor; y: number };

/**
 * Onde fica o nome de cada movimento, sem um cobrir o outro: a primeira altura livre, ou `null`
 * se nenhuma couber (o ponto continua no gráfico e o nome aparece na leitura).
 */
export function placeEventLabels(
  events: { x: number; text: string }[],
  { left, right, fontSize }: { left: number; right: number; fontSize: number },
): (EventLabel | null)[] {
  const rows = LABEL_ROWS.map((y) => ({ y, taken: [] as { start: number; end: number }[] }));
  return events.map(({ x, text }) => {
    const anchor = getLabelAnchor(x, left, right);
    const span = getSpan(x, textWidth(text, fontSize, true), anchor);
    const row = rows.find(({ taken }) =>
      taken.every(({ start, end }) => span.end + LABEL_GAP < start || span.start - LABEL_GAP > end),
    );
    row?.taken.push(span);
    return row ? { anchor, y: row.y } : null;
  });
}

function getLabelAnchor(x: number, left: number, right: number): LabelAnchor {
  if (x < left + EDGE_DISTANCE) return "start";
  return x > right - EDGE_DISTANCE ? "end" : "middle";
}

function getSpan(x: number, width: number, anchor: LabelAnchor) {
  const start = { start: x, middle: x - width / 2, end: x - width }[anchor];
  return { start, end: start + width };
}
