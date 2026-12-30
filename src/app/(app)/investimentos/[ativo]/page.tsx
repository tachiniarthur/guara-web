import { AssetOverviewScreen } from "@/features/investimentos/asset/components/asset-overview-screen";

/** Página do ativo: o segmento é o id da posição. */
export default async function AssetPage({ params }: PageProps<"/investimentos/[ativo]">) {
  const { ativo } = await params;
  return <AssetOverviewScreen id={ativo} />;
}
