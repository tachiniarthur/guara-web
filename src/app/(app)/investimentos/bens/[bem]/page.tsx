import { BelongingDetailScreen } from "@/features/investimentos/belongings/components/belonging-detail-screen";

/** Imóvel ou veículo: o segmento é o id do bem. */
export default async function BelongingPage({ params }: PageProps<"/investimentos/bens/[bem]">) {
  const { bem } = await params;
  return <BelongingDetailScreen id={bem} />;
}
