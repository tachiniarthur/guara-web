/** Cores das categorias na rosca e na lista, da que mais gastou à que menos gastou. */
const RANK_COLORS = ["#6DB3EC", "#FF6A50", "#F2C230", "#6CC08E", "#93A198"] as const;
/** Soma das categorias que não aparecem na lista. */
export const OTHER_CATEGORIES_COLOR = "#34443B";

export const categoryColor = (rank: number) => RANK_COLORS[rank] ?? OTHER_CATEGORIES_COLOR;
