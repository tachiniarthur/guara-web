import { act, fireEvent, render, screen } from "@testing-library/react";

import { useProfileAnswers } from "@/stores/profile-answers";

import { QuestionContinue } from "./question-continue";
import { QuestionFields } from "./question-fields";
import { RequireEarlierAnswers } from "./require-earlier-answers";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: vi.fn() }) }));

const question = {
  id: "goal",
  label: "Qual é o seu objetivo?",
  why: "Para medir o risco.",
  options: [
    { id: "protect", label: "Proteger" },
    { id: "growth", label: "Crescer" },
  ],
};

beforeEach(() => replace.mockClear());

describe("Pergunta do perfil de investidor", () => {
  it("começa sem resposta e só deixa continuar depois de escolher", () => {
    act(() => useProfileAnswers.setState({ answers: { onboarding: {}, refazer: {} } }));
    render(
      <>
        <QuestionFields question={question} number={1} scope="onboarding" kicker="Pergunta 1" />
        <QuestionContinue scope="onboarding" number={1} href="/onboarding/perfil/2" />
      </>,
    );
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
    expect(screen.queryByRole("link", { name: "Continuar" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("radio", { name: "Crescer" }));
    expect(screen.getByRole("link", { name: "Continuar" })).toHaveAttribute(
      "href",
      "/onboarding/perfil/2",
    );
  });

  it("pelo endereço, não pula perguntas: volta para a primeira sem resposta", () => {
    act(() => useProfileAnswers.setState({ answers: { onboarding: { 1: 0 }, refazer: {} } }));
    render(<RequireEarlierAnswers before={5} scope="onboarding" />);
    expect(replace).toHaveBeenCalledWith("/onboarding/perfil/2");
  });

  it("no refazer, volta para a pergunta que falta em Meu perfil", () => {
    act(() => useProfileAnswers.setState({ answers: { onboarding: {}, refazer: { 1: 0 } } }));
    render(<RequireEarlierAnswers before={4} scope="refazer" />);
    expect(replace).toHaveBeenCalledWith("/perfil/investidor?pergunta=2");
  });

  it("com as anteriores respondidas, fica", () => {
    act(() => useProfileAnswers.setState({ answers: { onboarding: { 1: 0, 2: 1 }, refazer: {} } }));
    render(<RequireEarlierAnswers before={3} scope="onboarding" />);
    expect(replace).not.toHaveBeenCalled();
  });
});
