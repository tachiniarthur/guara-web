import { AssetDetailsScreen } from "@/features/investimentos/asset/components/asset-details-screen";

/** Mais detalhes do ativo (o segmento é o id da posição). */
export default async function AssetDetailsPage({
  params,
}: PageProps<"/investimentos/[ativo]/detalhes">) {
  const { ativo } = await params;
  return <AssetDetailsScreen id={ativo} />;
}
