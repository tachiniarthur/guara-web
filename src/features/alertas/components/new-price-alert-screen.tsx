"use client";

import { useSession } from "@/features/acesso/session";

import { NewPriceAlertForm } from "./new-price-alert-form";
import { PriceAlertFormPage } from "./price-alert-form-page";

/** Novo alerta de preço: com conta de verdade, o formulário que cria pela API; senão, o protótipo. */
export function NewPriceAlertScreen() {
  const { live } = useSession();
  return live ? <NewPriceAlertForm /> : <PriceAlertFormPage mode="novo" />;
}
