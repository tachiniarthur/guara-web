import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as z from "zod";

import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { apiRequest, getErrorMessage } from "@/lib/api";
import type { BudgetPreviewScreenDtoOutput } from "@/lib/api-contract/types.gen";
import {
  zBudgetOptionsScreenDtoOutput,
  zBudgetPreviewScreenDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiQuery, invalidateApi } from "@/lib/api-query";
import { parseMoneyInput, toMoneyInputText } from "@/lib/money-input";

export type BudgetPreviewData = BudgetPreviewScreenDtoOutput;

/** O teto que está sendo editado; `null` num teto novo. */
export type EditedBudget = { id: string; categoryId: string; limitCents: number | null } | null;

const PREVIEW_PATH = "/v1/screens/budgets/preview";
/** As prévias de valores digitados não precisam durar. */
const PREVIEW_CACHE_TIME = 60_000;
const savedBudgetSchema = z.object({ id: z.string() });

/** As categorias de gasto que ainda não têm teto. */
export function useBudgetOptions({ enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery("/v1/screens/budgets/options", zBudgetOptionsScreenDtoOutput, { enabled }),
  );
}

/** Como o teto ficaria com os gastos da categoria (espera a pessoa parar de digitar). */
function useBudgetPreview(categoryId: string, limitCents: number | null) {
  const search = new URLSearchParams({ categoryId });
  if (limitCents !== null) search.set("limitCents", String(limitCents));
  const settledSearch = useDebouncedValue(search.toString());
  return useQuery({
    ...apiQuery<BudgetPreviewData>(
      `${PREVIEW_PATH}?${settledSearch}`,
      zBudgetPreviewScreenDtoOutput,
      { enabled: settledSearch.includes(`categoryId=${categoryId}`) && categoryId !== "" },
    ),
    // Fora da chave da API: não vai para a cópia do navegador.
    queryKey: ["budget-preview", settledSearch],
    gcTime: PREVIEW_CACHE_TIME,
    // Ao mudar o valor, a prévia anterior fica até a nova chegar; ao mudar a categoria, não.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1]?.split("&")[0] === `categoryId=${categoryId}`
        ? previous
        : undefined,
  });
}

function useSaveBudget(edited: EditedBudget) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ categoryId, limitCents }: { categoryId: string; limitCents: number }) =>
      edited
        ? apiRequest(`/v1/budgets/${edited.id}`, savedBudgetSchema, {
            method: "PATCH",
            body: { limitCents },
          })
        : apiRequest("/v1/budgets", savedBudgetSchema, {
            method: "POST",
            body: { categoryId, limitCents },
          }),
    onSuccess: () => invalidateApi(client, "/v1/budgets", "/v1/dashboard", "/v1/insights"),
  });
}

/** O formulário de teto: categoria, valor, prévia e envio. */
export function useBudgetForm({
  edited,
  onSaved,
}: {
  edited: EditedBudget;
  onSaved: (id: string) => void;
}) {
  const [categoryId, setCategoryId] = useState(edited?.categoryId ?? "");
  const [limit, setLimit] = useState(toMoneyInputText(edited?.limitCents));
  const [fieldError, setFieldError] = useState<string | null>(null);
  const saveBudget = useSaveBudget(edited);
  const limitCents = parseMoneyInput(limit);
  const preview = useBudgetPreview(categoryId, limitCents);

  const save = () => {
    if (!categoryId) return setFieldError("Escolha uma categoria.");
    if (limitCents === null) return setFieldError("Informe o valor do teto.");
    setFieldError(null);
    saveBudget.mutate({ categoryId, limitCents }, { onSuccess: ({ id }) => onSaved(id) });
  };

  return {
    categoryId,
    setCategoryId: (value: string) => {
      setCategoryId(value);
      setFieldError(null);
    },
    limit,
    setLimit: (value: string) => {
      setLimit(value);
      setFieldError(null);
    },
    preview: preview.data,
    hasPreviewFailed: preview.isLoadingError,
    errorText:
      fieldError ??
      (saveBudget.error && getErrorMessage(saveBudget.error, "Não deu para salvar o teto.")),
    isSaving: saveBudget.isPending,
    save,
  };
}
