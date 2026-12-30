import { prototypeBudgetDetails } from "@/features/gastos/budgets-prototype";
import { EditBudgetScreen } from "@/features/gastos/components/budget-form-screen";

export function generateStaticParams() {
  return prototypeBudgetDetails.map(({ budget }) => ({ id: budget.id }));
}

/** Edição de um teto. Os do protótipo saem no build; os da API, na hora. */
export default async function EditBudgetPage({ params }: PageProps<"/alertas/tetos/[id]/editar">) {
  const { id } = await params;
  return <EditBudgetScreen id={id} />;
}
