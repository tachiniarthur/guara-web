import { notFound } from "next/navigation";

import { findPrototypeBudget, prototypeBudgetDetails } from "@/features/gastos/budgets-prototype";
import { BudgetFormPage } from "@/features/gastos/components/budget-form-page";

export function generateStaticParams() {
  return prototypeBudgetDetails.map(({ budget }) => ({ id: budget.id }));
}

export default async function EditBudgetPage({ params }: PageProps<"/alertas/tetos/[id]/editar">) {
  const { id } = await params;
  const detail = findPrototypeBudget(id);
  if (!detail) notFound();
  return (
    <BudgetFormPage
      mode="editar"
      parent={{ label: detail.budget.categoryName, href: `/alertas/tetos/${id}` }}
    />
  );
}
