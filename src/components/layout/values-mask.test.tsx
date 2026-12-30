import { act, render, screen, waitFor } from "@testing-library/react";

import { usePrivacy } from "@/stores/privacy";

import { ValuesMask } from "./values-mask";

const setHidden = (hidden: boolean) => act(() => usePrivacy.getState().setHidden(hidden));

function Balance({ value }: { value: string }) {
  return (
    <>
      <ValuesMask />
      <p data-testid="balance">{value}</p>
    </>
  );
}

const balance = () => screen.getByTestId("balance").textContent;

afterEach(() => setHidden(false));

describe("ocultar valores", () => {
  it("esconde reais e dólares e devolve ao mostrar", () => {
    render(<Balance value="R$ 1.249,90 e US$ 300,50, 12% e R$ 3,0 milhões" />);
    setHidden(true);
    expect(balance()).toBe("R$ ••• e US$ •••, 12% e R$ •••");
    setHidden(false);
    expect(balance()).toBe("R$ 1.249,90 e US$ 300,50, 12% e R$ 3,0 milhões");
  });

  it("não revela que são milhões", () => {
    render(<Balance value="R$ 1,74 mi, R$ 46 mil e R$ 2 milhões" />);
    setHidden(true);
    expect(balance()).toBe("R$ •••, R$ ••• e R$ •••");
  });

  it("esconde o valor que chega depois no mesmo lugar", async () => {
    setHidden(true);
    const { rerender } = render(<Balance value="—" />);
    rerender(<Balance value="R$ 1.249,90" />);
    await waitFor(() => expect(balance()).toBe("R$ •••"));
  });

  it("não traz de volta um valor que saiu da tela enquanto estava oculto", async () => {
    const { rerender } = render(<Balance value="R$ 1.249,90" />);
    setHidden(true);
    rerender(<Balance value="—" />);
    setHidden(false);
    expect(balance()).toBe("—");
  });
});
