import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import * as z from "zod";

import { useAssetQuote } from "@/hooks/use-market-assets";
import { apiRequest, getErrorMessage } from "@/lib/api";
import { invalidateApi } from "@/lib/api-query";
import { toAssetReference } from "@/lib/market";

import type { PriceAlertScreenData } from "./alerts-screen";
import {
  EMPTY_PRICE_ALERT_FIELDS,
  readPriceAlert,
  toPriceAlertFields,
  type PriceAlertFields,
  type PriceAlertInput,
} from "./price-alert-input";

const savedAlertSchema = z.object({ id: z.string() });

/**
 * O formulário de alerta de preço: campos, cotação do ativo e envio. Com `alert`, muda o alvo de um
 * alerta ativo; um que já disparou não volta a valer, então renovar cria outro do mesmo ativo.
 */
export function usePriceAlertForm({
  alert,
  onSaved,
}: {
  alert: PriceAlertScreenData | null;
  onSaved: (id: string) => void;
}) {
  const [fields, setFields] = useState(
    alert ? toPriceAlertFields(alert) : EMPTY_PRICE_ALERT_FIELDS,
  );
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const saveAlert = useSavePriceAlert(alert?.trigger === null ? alert.id : null);
  const asset = toAssetReference(fields);
  const quote = useAssetQuote(asset);

  function save() {
    const result = readPriceAlert(fields, asset);
    if ("error" in result) return setInvalidText(result.error);
    setInvalidText(null);
    saveAlert.mutate(result.input, { onSuccess: ({ id }) => onSaved(id) });
  }

  const saveError = saveAlert.error
    ? getErrorMessage(saveAlert.error, "Não deu para salvar o alerta.")
    : null;
  return {
    fields,
    updateFields: (changes: Partial<PriceAlertFields>) => setFields({ ...fields, ...changes }),
    asset,
    quote,
    errorText: invalidText ?? saveError,
    isSaving: saveAlert.isPending,
    save,
  };
}

/** Com `id`, muda o alerta; sem ele, cria. */
function useSavePriceAlert(id: string | null) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ direction, targetPriceCents, ...asset }: PriceAlertInput) =>
      id === null
        ? apiRequest("/v1/price-alerts", savedAlertSchema, {
            method: "POST",
            body: { ...asset, direction, targetPriceCents },
          })
        : apiRequest(`/v1/price-alerts/${id}`, savedAlertSchema, {
            method: "PATCH",
            body: { direction, targetPriceCents },
          }),
    onSuccess: () => invalidateApi(client, "/v1/price-alerts", "/v1/dashboard"),
  });
}
