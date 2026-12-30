import { AssetChartScreen } from "@/features/investimentos/asset/components/asset-chart-screen";

/** Gráfico completo do ativo (o segmento é o id da posição). */
export default async function AssetChartPage({
  params,
}: PageProps<"/investimentos/[ativo]/grafico">) {
  const { ativo } = await params;
  return <AssetChartScreen id={ativo} />;
}
