import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as z from "zod";

import { useAssetQuote, useCatalogAsset } from "@/hooks/use-market-assets";
import { apiRequest, getErrorMessage } from "@/lib/api";
import { invalidateApi } from "@/lib/api-query";
import { toAssetReference } from "@/lib/market";

import {
  EMPTY_FIXED_INCOME_FIELDS,
  createListedFields,
  previewFixedIncome,
  previewListed,
  readFixedIncome,
  readListed,
  type InvestmentInput,
  type InvestmentType,
} from "./investment-input";
import { PORTFOLIO_PATHS } from "./positions-screen";

const createdPositionSchema = z.object({ id: z.string() });

/** O cadastro manual: os campos de cada tipo, a prévia e o envio. */
export function useNewInvestment({ onCreated }: { onCreated: () => void }) {
  const [type, setType] = useState<InvestmentType>("listed");
  const [listed, setListed] = useState(createListedFields);
  const [fixedIncome, setFixedIncome] = useState(EMPTY_FIXED_INCOME_FIELDS);
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const create = useCreatePosition();

  const isFixedIncome = type === "fixed_income";
  // Cripto é sempre cotada na B3 (em reais).
  const listedFields = type === "crypto" ? { ...listed, market: "b3" as const } : listed;
  const asset = toAssetReference(listedFields);
  const quote = useAssetQuote(asset, { enabled: !isFixedIncome });
  const lookup = useCatalogAsset(asset.symbol, {
    enabled: !isFixedIncome && asset.micCode === null,
    type: type === "crypto" ? "crypto" : undefined,
  });

  function save() {
    const result = isFixedIncome ? readFixedIncome(fixedIncome) : readListed(listedFields, lookup);
    if ("error" in result) {
      setInvalidText(result.error);
      if (!isFixedIncome && lookup.status === "failed") lookup.retry();
      return;
    }
    setInvalidText(null);
    create.mutate(result.input, { onSuccess: onCreated });
  }

  const saveError = create.error
    ? getErrorMessage(create.error, "Não deu para salvar o investimento.")
    : null;
  return {
    type,
    setType,
    listed: listedFields,
    updateListed: (changes: Partial<typeof listed>) => setListed({ ...listed, ...changes }),
    fixedIncome,
    updateFixedIncome: (changes: Partial<typeof fixedIncome>) =>
      setFixedIncome({ ...fixedIncome, ...changes }),
    asset,
    quote,
    lookup,
    preview: isFixedIncome
      ? previewFixedIncome(fixedIncome)
      : previewListed(listedFields, quote.quote),
    errorText: invalidText ?? saveError,
    isSaving: create.isPending,
    save,
  };
}

function useCreatePosition() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: InvestmentInput) =>
      apiRequest("/v1/investments/positions", createdPositionSchema, {
        method: "POST",
        body: input,
      }),
    onSuccess: () => invalidateApi(client, ...PORTFOLIO_PATHS),
  });
}
