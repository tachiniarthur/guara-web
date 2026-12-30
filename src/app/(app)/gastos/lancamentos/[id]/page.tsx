import { TransactionScreen } from "@/features/gastos/components/transaction-screen";

/** Um lançamento (o id vem da API, então a página é montada a cada pedido). */
export default async function TransactionPage({ params }: PageProps<"/gastos/lancamentos/[id]">) {
  const { id } = await params;
  return <TransactionScreen transactionId={id} />;
}
