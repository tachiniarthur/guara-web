import { notFound } from "next/navigation";

import { PriceAlertFormPage } from "@/features/alertas/components/price-alert-form-page";
import { findPrototypePriceAlert, prototypePriceAlertDetails } from "@/features/alertas/prototype";

export function generateStaticParams() {
  return prototypePriceAlertDetails.map(({ id }) => ({ id }));
}

export default async function EditPriceAlertPage({
  params,
}: PageProps<"/alertas/precos/[id]/editar">) {
  const { id } = await params;
  const alert = findPrototypePriceAlert(id);
  if (!alert) notFound();
  return (
    <PriceAlertFormPage
      mode="editar"
      parent={{ label: alert.symbol, href: `/alertas/precos/${id}` }}
    />
  );
}
