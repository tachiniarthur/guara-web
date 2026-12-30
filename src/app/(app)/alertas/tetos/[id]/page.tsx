import { prototypeBudgetDetails } from "@/features/gastos/budgets-prototype";
import { BudgetDetailScreen } from "@/features/gastos/components/budget-detail-screen";

export function generateStaticParams() {
  return prototypeBudgetDetails.map(({ budget }) => ({ id: budget.id }));
}

/** Um teto de gasto. Os do protótipo saem no build; os da API, na hora. */
export default async function BudgetPage({ params }: PageProps<"/alertas/tetos/[id]">) {
  const { id } = await params;
  return <BudgetDetailScreen id={id} />;
}
