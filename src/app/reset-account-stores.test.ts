import { describe, expect, it } from "vitest";

import { NEW_CONVERSATION, startTurn, useChatTurns } from "@/features/conversas/chat-turns";
import { useChatPanel } from "@/stores/chat-panel";
import { useOnboardingBanks } from "@/stores/onboarding-banks";
import { useProfileAnswers } from "@/stores/profile-answers";
import { useSavedSimulations, type SavedSimulation } from "@/stores/saved-simulations";

import { resetAccountStores } from "./reset-account-stores";

describe("dados da conta nas stores", () => {
  it("ao sair, somem da memória e do navegador", () => {
    useSavedSimulations.getState().add({ id: "s1", name: "Aposentadoria" } as SavedSimulation);
    useProfileAnswers.getState().answer("onboarding", 1, 2);
    useOnboardingBanks.getState().connect("itau");
    useChatPanel.getState().openConversation("11111111-1111-4111-8111-111111111111");
    startTurn(NEW_CONVERSATION, "oi");
    expect(localStorage.getItem("guara-saved-simulations")).not.toBeNull();

    resetAccountStores();

    expect(useSavedSimulations.getState().items).toEqual([]);
    expect(useProfileAnswers.getState().answers).toEqual({ onboarding: {}, refazer: {} });
    expect(useOnboardingBanks.getState().connected).toEqual([]);
    expect(localStorage.getItem("guara-saved-simulations")).toBeNull();
    expect(sessionStorage.getItem("guara-profile-answers")).toBeNull();
    expect(sessionStorage.getItem("guara-onboarding-banks")).toBeNull();
    expect(useChatPanel.getState().conversationId).toBeNull();
    expect(useChatTurns.getState().turns).toEqual({});
  });
});
