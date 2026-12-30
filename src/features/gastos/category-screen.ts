import { useQuery } from "@tanstack/react-query";

import type { CategoryScreenDtoOutput } from "@/lib/api-contract/types.gen";
import { zCategoryScreenDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery, type ApiPath } from "@/lib/api-query";

export type CategoryScreenData = CategoryScreenDtoOutput;

/** Uma categoria no mês (`month` em `yyyy-MM`; `null` = o atual). */
export function useCategoryScreen(
  categoryId: string,
  { enabled, month }: { enabled: boolean; month: string | null },
) {
  const search = month ? `?month=${month}` : "";
  const path: ApiPath = `/v1/screens/spending/categories/${encodeURIComponent(categoryId)}${search}`;
  return useQuery(apiQuery(path, zCategoryScreenDtoOutput, { enabled }));
}
