import { useSavedSimulations } from "./saved-simulations";

it("aproveita as simulações salvas pela versão anterior do site", async () => {
  const legacy = {
    id: "aposentadoria:x",
    tipo: "Aposentadoria",
    icone: "loader",
    href: "/simulador",
    nome: "Aposentadoria em 25 anos",
    valor: "R$ 5.640/mês",
    resumo: "para R$ 10.000 de renda em 2051",
    salva: "Salva em 23/09/2026",
  };
  localStorage.setItem(
    "guara-saved-simulations",
    JSON.stringify({ state: { items: [legacy] }, version: 0 }),
  );

  await useSavedSimulations.persist.rehydrate();

  expect(useSavedSimulations.getState().items).toEqual([
    {
      id: "aposentadoria:x",
      kind: "retirement",
      kindLabel: "Aposentadoria",
      name: "Aposentadoria em 25 anos",
      value: "R$ 5.640/mês",
      summary: "para R$ 10.000 de renda em 2051",
      savedLabel: "Salva em 23/09/2026",
    },
  ]);
});
