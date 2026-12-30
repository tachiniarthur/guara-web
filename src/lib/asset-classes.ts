import type { HomeScreenDtoOutput } from "./api-contract/types.gen";

export type AssetClass =
  HomeScreenDtoOutput["overview"]["investments"]["allocation"][number]["assetClass"];

/** Cor de cada classe de ativo (a mesma em todas as telas). */
export const ASSET_CLASS_COLORS: Record<AssetClass, string> = {
  fixed_income: "#6DB3EC",
  equities: "#FF6A50",
  real_estate: "#F2C230",
  alternatives: "#6CC08E",
};
