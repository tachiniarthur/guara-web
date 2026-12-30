import { describe, expect, it } from "vitest";

import { groupConversations } from "./conversation-groups";
import { conversationMock } from "./conversation.mock";

const TODAY = { key: "today", label: "Hoje" };
const OCTOBER = { key: "2026-10", label: "Outubro" };

describe("histórico de conversas", () => {
  it("junta as seguidas do mesmo período, também entre páginas, e mantém a ordem", () => {
    const groups = groupConversations([
      conversationMock({ title: "a", group: TODAY }),
      conversationMock({ title: "b", group: TODAY }),
      conversationMock({ title: "c", group: OCTOBER }),
    ]);
    expect(groups.map((group) => [group.label, group.items.map((item) => item.title)])).toEqual([
      ["Hoje", ["a", "b"]],
      ["Outubro", ["c"]],
    ]);
  });
});
