import { ConversationScreen } from "@/features/conversas/components/conversation-screen";

/** Uma conversa (o id vem da API, então a página é montada a cada pedido). */
export default async function ConversaPage({ params }: PageProps<"/conversas/[id]">) {
  const { id } = await params;
  return <ConversationScreen id={id} />;
}
