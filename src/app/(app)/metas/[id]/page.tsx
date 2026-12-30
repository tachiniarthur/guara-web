import { GoalDetailScreen } from "@/features/metas/components/goal-detail-screen";

/** Uma meta: o segmento é o id dela (a tela busca tudo na API). */
export default async function MetaPage({ params }: PageProps<"/metas/[id]">) {
  const { id } = await params;
  return <GoalDetailScreen id={id} />;
}
