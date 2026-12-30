import { AssetEventsScreen } from "@/features/investimentos/asset/components/asset-events-screen";

/** Proventos e eventos corporativos do ativo (o segmento é o id da posição). */
export default async function AssetEventsPage({
  params,
}: PageProps<"/investimentos/[ativo]/eventos">) {
  const { ativo } = await params;
  return <AssetEventsScreen id={ativo} />;
}
