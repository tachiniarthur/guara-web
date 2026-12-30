import { PriceAlertScreen } from "@/features/alertas/components/price-alert-screen";
import { prototypePriceAlertDetails } from "@/features/alertas/prototype";

export function generateStaticParams() {
  return prototypePriceAlertDetails.map(({ id }) => ({ id }));
}

/** Um alerta de preço. Os do protótipo saem no build; os da API, na hora. */
export default async function PriceAlertPage({ params }: PageProps<"/alertas/precos/[id]">) {
  const { id } = await params;
  return <PriceAlertScreen id={id} />;
}
