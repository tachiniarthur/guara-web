import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { z } from "zod";

import { useAssetQuote } from "@/hooks/use-market-assets";
import { apiRequest, getErrorMessage } from "@/lib/api";
import { invalidateApi } from "@/lib/api-query";
import { toAssetReference } from "@/lib/market";

import {
  EMPTY_PRICE_ALERT_FIELDS,
  readPriceAlert,
  type PriceAlertFields,
  type PriceAlertInput,
} from "./price-alert-input";

const createdAlertSchema = z.object({ id: z.string() });

/** O formulário de alerta de preço: campos, cotação do ativo e envio. */
export function useNewPriceAlert({ onCreated }: { onCreated: (id: string) => void }) {
  const [fields, setFields] = useState(EMPTY_PRICE_ALERT_FIELDS);
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const create = useCreatePriceAlert();
  const asset = toAssetReference(fields);
  const quote = useAssetQuote(asset);

  function save() {
    const result = readPriceAlert(fields, asset);
    if ("error" in result) return setInvalidText(result.error);
    setInvalidText(null);
    create.mutate(result.input, { onSuccess: ({ id }) => onCreated(id) });
  }

  const saveError = create.error
    ? getErrorMessage(create.error, "Não deu para criar o alerta.")
    : null;
  return {
    fields,
    updateFields: (changes: Partial<PriceAlertFields>) => setFields({ ...fields, ...changes }),
    asset,
    quote,
    errorText: invalidText ?? saveError,
    isSaving: create.isPending,
    save,
  };
}

function useCreatePriceAlert() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: PriceAlertInput) =>
      apiRequest("/v1/price-alerts", createdAlertSchema, { method: "POST", body: input }),
    onSuccess: () => invalidateApi(client, "/v1/price-alerts", "/v1/dashboard"),
  });
}
