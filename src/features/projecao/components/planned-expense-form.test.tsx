import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { shiftMonth } from "@/lib/live-format";

import { getCurrentMonth, getNewExpenseFields } from "../planned-expense-input";
import { PlannedExpenseForm } from "./planned-expense-form";

it("mostra o que falta e só envia quando está completo", () => {
  const currentMonth = getCurrentMonth();
  const onSubmit = vi.fn();
  render(
    <PlannedExpenseForm
      initialFields={getNewExpenseFields(currentMonth)}
      apiError={null}
      onSubmit={onSubmit}
      actions={<button type="submit">Salvar</button>}
    />,
  );
  const fill = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const save = () => fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

  save();
  expect(screen.getByRole("alert")).toHaveTextContent("Dê um nome ao gasto.");
  expect(onSubmit).not.toHaveBeenCalled();

  fill("Nome", "Parcela do carro");
  fill("Valor por mês", "1.520,00");
  fireEvent.click(screen.getByLabelText(/Sem data para acabar/));
  fill("Último mês", "2099-06");
  save();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(onSubmit).toHaveBeenCalledWith({
    name: "Parcela do carro",
    amountCents: 152_000,
    startMonth: shiftMonth(currentMonth, 1),
    endMonth: "2099-06",
  });
});
