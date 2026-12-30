import { EditPriceAlertScreen } from "@/features/alertas/components/price-alert-form-screen";
import { prototypePriceAlertDetails } from "@/features/alertas/prototype";

export function generateStaticParams() {
  return prototypePriceAlertDetails.map(({ id }) => ({ id }));
}

/** Edição de um alerta de preço. Os do protótipo saem no build; os da API, na hora. */
export default async function EditPriceAlertPage({
  params,
}: PageProps<"/alertas/precos/[id]/editar">) {
  const { id } = await params;
  return <EditPriceAlertScreen id={id} />;
}
