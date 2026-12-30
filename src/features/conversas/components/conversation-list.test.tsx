import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, apiRequest } from "@/lib/api";
import type * as OriginalApi from "@/lib/api";

import { conversationMock } from "../conversation.mock";
import { ConversationList } from "./conversation-list";

vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalApi>()),
  apiRequest: vi.fn(),
}));

const request = vi.mocked(apiRequest);

function renderList() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <ConversationList />
    </QueryClientProvider>,
  );
}

describe("histórico de conversas", () => {
  beforeEach(() => request.mockReset());

  it("mostra o período e a hora que vêm da API, com link para a conversa", async () => {
    request.mockResolvedValue({ data: [conversationMock()], nextCursor: null });
    renderList();
    const link = await screen.findByRole("link", { name: /Gastos de novembro.*14:32/ });
    expect(link).toHaveAttribute("href", `/conversas/${conversationMock().id}`);
    expect(screen.getByRole("heading", { name: "Hoje" })).toBeInTheDocument();
  });

  it("falha ao buscar as mais antigas não esconde as já carregadas", async () => {
    request.mockResolvedValueOnce({ data: [conversationMock()], nextCursor: "mais" });
    renderList();
    request.mockRejectedValueOnce(new ApiError("network"));
    fireEvent.click(await screen.findByText("Ver conversas mais antigas"));
    expect(await screen.findByText(/Não deu para carregar as mais antigas/)).toBeInTheDocument();
    expect(screen.getByText("Gastos de novembro")).toBeInTheDocument();
  });

  it("sem resposta da API, avisa e oferece tentar de novo", async () => {
    request.mockRejectedValueOnce(new ApiError("unavailable"));
    renderList();
    request.mockResolvedValueOnce({ data: [], nextCursor: null });
    fireEvent.click(await screen.findByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByText(/vão aparecer aqui/)).toBeInTheDocument();
  });
});
