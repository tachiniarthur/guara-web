import { resetChatTurns } from "@/features/conversas/chat-turns";
import { useChatPanel } from "@/stores/chat-panel";
import { useGoalDraft } from "@/stores/goal-draft";
import { useOnboardingBanks } from "@/stores/onboarding-banks";
import { useProfileAnswers } from "@/stores/profile-answers";
import { useSavedSimulations } from "@/stores/saved-simulations";

/**
 * Stores com dados da conta (simulações salvas, respostas do perfil, bancos do onboarding): ao
 * sair ou trocar de conta, zera a memória (senão a store grava tudo de volta) e apaga a cópia no
 * navegador. O chat também: a resposta em andamento é cortada e o painel esquece a conversa.
 * `guara-settings` fica: são preferências do aparelho (tamanho do texto, movimento).
 */
export function resetAccountStores(): void {
  useSavedSimulations.setState({ items: [] });
  useProfileAnswers.setState({ answers: { onboarding: {}, refazer: {} } });
  useOnboardingBanks.setState({ connected: [], justConnected: null });
  useSavedSimulations.persist.clearStorage();
  useProfileAnswers.persist.clearStorage();
  useOnboardingBanks.persist.clearStorage();
  useGoalDraft.setState({ draft: null });
  resetChatTurns();
  useChatPanel.getState().reset();
}
