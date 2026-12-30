import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, apiRequest, apiStream } from "@/lib/api";
import type * as OriginalApi from "@/lib/api";

import { chatKeys } from "./api";
import { NEW_CONVERSATION, getTurn, resetChatTurns, stopReply } from "./chat-turns";
import { CONVERSATION_ID, conversationMock, messageMock } from "./conversation.mock";
import { useAskGuara } from "./use-ask-guara";

vi.mock("@/lib/api", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalApi>()),
  apiRequest: vi.fn(),
  apiStream: vi.fn(),
}));

const request = vi.mocked(apiRequest);
const stream = vi.mocked(apiStream);

const QUESTION = messageMock("user", "Quanto gastei?", {
  id: "22222222-2222-4222-8222-222222222222",
});
const REPLY = messageMock("assistant", "R$ 100,00.", {
  id: "33333333-3333-4333-8333-333333333333",
});

type Controls = { send: (event: string, data: unknown) => void; end: () => void };

/** Resposta em streaming controlada pelo teste; parar a conexão falha a leitura, como no fetch. */
function openStream(): Controls {
  const encoder = new TextEncoder();
  let controller: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({
    start: (created) => {
      controller = created;
    },
  });
  stream.mockImplementationOnce((_path, _body, signal) => {
    signal?.addEventListener("abort", () =>
      controller.error(new DOMException("parada", "AbortError")),
    );
    return Promise.resolve(body);
  });
  return {
    send: (event, data) =>
      controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)),
    end: () => controller.close(),
  };
}

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  client.setQueryData(chatKeys.messages(CONVERSATION_ID), {
    pages: [{ data: [], nextCursor: null }],
    pageParams: [""],
  });
  const { result } = renderHook(() => useAskGuara(), { wrapper });
  const savedMessages = () =>
    client
      .getQueryData<{ pages: { data: { id: string }[] }[] }>(chatKeys.messages(CONVERSATION_ID))
      ?.pages.flatMap((page) => page.data.map((message) => message.id));
  return { ask: result.current, savedMessages };
}

const settle = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

describe("mandar uma pergunta", () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => {
    resetChatTurns();
    request.mockReset();
    stream.mockReset();
    vi.useRealTimers();
  });

  it("mostra a resposta chegando e, no fim, deixa a conversa com as mensagens gravadas", async () => {
    const { ask, savedMessages } = setup();
    const reply = openStream();
    expect(ask(CONVERSATION_ID, " Quanto gastei? ")).toBe(true);
    // Outra pergunta com a primeira em andamento não é aceita (quem chama mantém o texto).
    expect(ask(CONVERSATION_ID, "E ontem?")).toBe(false);

    reply.send("message", { message: QUESTION });
    reply.send("tool", { name: "get_spending_summary", label: "seus gastos" });
    reply.send("delta", { text: "R$ 100" });
    await waitFor(() =>
      expect(getTurn(CONVERSATION_ID)).toMatchObject({
        phase: "streaming",
        question: "Quanto gastei?",
        lookup: "seus gastos",
        reply: "R$ 100",
      }),
    );

    reply.send("reply", { message: REPLY });
    reply.send("done", {});
    reply.end();
    await waitFor(() => expect(getTurn(CONVERSATION_ID)).toBeUndefined());
    expect(savedMessages()).toEqual([REPLY.id, QUESTION.id]);
  });

  it("recusada pela API: fica como não enviada, com o motivo", async () => {
    const { ask } = setup();
    const refusal = new ApiError("conflict", "Espere a resposta anterior terminar.");
    stream.mockRejectedValueOnce(refusal);
    ask(CONVERSATION_ID, "Quanto gastei?");
    await waitFor(() =>
      expect(getTurn(CONVERSATION_ID)).toMatchObject({
        phase: "failed",
        isQuestionSaved: false,
        error: refusal,
      }),
    );
  });

  it("falha depois de a pergunta ser gravada: avisa que a resposta não chegou", async () => {
    const { ask } = setup();
    request.mockResolvedValue({ data: [QUESTION], nextCursor: null });
    const reply = openStream();
    ask(CONVERSATION_ID, "Quanto gastei?");
    reply.send("message", { message: QUESTION });
    reply.send("error", { code: "INTERNAL_ERROR", message: "Algo deu errado do nosso lado." });
    reply.end();
    await settle(4_000);
    await waitFor(() =>
      expect(getTurn(CONVERSATION_ID)).toMatchObject({
        phase: "failed",
        isQuestionSaved: true,
        error: { message: "Algo deu errado do nosso lado." },
      }),
    );
  });

  it("parar: mantém o texto parcial até a resposta interrompida estar gravada", async () => {
    const { ask, savedMessages } = setup();
    request
      .mockResolvedValueOnce({ data: [QUESTION], nextCursor: null })
      .mockResolvedValue({ data: [REPLY, QUESTION], nextCursor: null });
    const reply = openStream();
    ask(CONVERSATION_ID, "Quanto gastei?");
    reply.send("message", { message: QUESTION });
    reply.send("delta", { text: "R$ 10" });
    await waitFor(() => expect(getTurn(CONVERSATION_ID)?.reply).toBe("R$ 10"));

    stopReply(CONVERSATION_ID);
    await waitFor(() =>
      expect(getTurn(CONVERSATION_ID)).toMatchObject({ phase: "settling", reply: "R$ 10" }),
    );
    await settle(400);
    expect(getTurn(CONVERSATION_ID)?.phase).toBe("settling");
    await settle(1_000);
    await waitFor(() => expect(getTurn(CONVERSATION_ID)).toBeUndefined());
    expect(savedMessages()).toEqual([REPLY.id, QUESTION.id]);
  });

  it("conversa nova: cria, passa a pergunta para ela e avisa o id", async () => {
    const { ask } = setup();
    request.mockResolvedValueOnce(conversationMock());
    openStream();
    const onCreated = vi.fn();
    ask(null, "Quanto gastei?", { onCreated });
    expect(getTurn(NEW_CONVERSATION)?.phase).toBe("sending");
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(CONVERSATION_ID));
    expect(getTurn(NEW_CONVERSATION)).toBeUndefined();
    expect(getTurn(CONVERSATION_ID)?.question).toBe("Quanto gastei?");
  });
});
