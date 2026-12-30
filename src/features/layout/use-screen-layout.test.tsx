import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

import { apiRequest } from "@/lib/api";
import type * as OriginalSession from "@/lib/session";

import { type BlockDef, updateBlock } from "./model";
import { useScreenLayout } from "./use-screen-layout";

vi.mock("@/lib/api", () => ({ apiRequest: vi.fn() }));
vi.mock("@/lib/session", async (importOriginal) => ({
  ...(await importOriginal<typeof OriginalSession>()),
  useSession: () => ({ live: true }),
}));

type SaveRequest = { method?: string; body?: { version: number; blocks: { id: string }[] } };

const defs: readonly BlockDef[] = [
  { id: "resumo", label: "Resumo", defaultSize: "m", sizes: ["m", "l"] },
  { id: "metas", label: "Metas", defaultSize: "m", sizes: ["m", "l"] },
];

/** Os envios (PUT) em ordem, cada um esperando a resposta que o teste escolher. */
let saves: { body: NonNullable<SaveRequest["body"]>; respond: () => void; fail: () => void }[];

beforeEach(() => {
  window.localStorage.clear();
  saves = [];
  vi.mocked(apiRequest).mockImplementation((_path, _schema, options) => {
    const { method, body } = (options ?? {}) as SaveRequest;
    if (method !== "PUT" || !body) return Promise.resolve({ version: null, blocks: null });
    return new Promise((resolve, reject) => {
      saves.push({
        body,
        respond: () => resolve(body),
        fail: () => reject(new Error("sem internet")),
      });
    });
  });
});

function renderLayout() {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useScreenLayout("home", defs), { wrapper }).result;
}

function hideBlock(layout: ReturnType<typeof renderLayout>, id: string) {
  act(() => layout.current.startEditing());
  act(() => layout.current.change(updateBlock(layout.current.blocks, id, { hidden: true })));
  act(() => layout.current.finish());
}

const hiddenIds = (blocks: readonly { id: string }[]) =>
  blocks.filter((block) => "hidden" in block && block.hidden).map((block) => block.id);

describe("salvar o layout na conta", () => {
  it("a edição concluída durante um envio não se perde: vai em seguida", async () => {
    const layout = renderLayout();
    hideBlock(layout, "resumo");
    await waitFor(() => expect(saves).toHaveLength(1));
    hideBlock(layout, "metas");

    act(() => saves[0]!.respond());
    await waitFor(() => expect(saves).toHaveLength(2));
    expect(hiddenIds(saves[1]!.body.blocks)).toEqual(["resumo", "metas"]);
    act(() => saves[1]!.respond());
    await waitFor(() =>
      expect(window.localStorage.getItem("guara:layout:home")).not.toContain("pending"),
    );
    expect(hiddenIds(layout.current.blocks)).toEqual(["resumo", "metas"]);
  });

  it("um envio que falhou não se repete sozinho na mesma tela", async () => {
    const layout = renderLayout();
    hideBlock(layout, "resumo");
    await waitFor(() => expect(saves).toHaveLength(1));
    await act(async () => {
      saves[0]!.fail();
      await Promise.resolve();
    });
    expect(saves).toHaveLength(1);
    expect(hiddenIds(layout.current.blocks)).toEqual(["resumo"]);
  });
});
