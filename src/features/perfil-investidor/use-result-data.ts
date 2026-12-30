import { useHydrated } from "@/hooks/use-hydrated";
import { useSession } from "@/lib/session";
import { useProfileAnswers, type QuestionnaireScope } from "@/stores/profile-answers";

import { toProfileAnswers, type ProfileAnswers } from "./answers";
import {
  useProfileResult,
  useQuestionnaire,
  type ProfileResultData,
  type Questionnaire,
} from "./investor-profile";

/** O resultado do questionário; "loading" também quando falta resposta (a tela leva até ela). */
export type ResultState =
  | { status: "error" }
  | { status: "loading"; questionCount: number | null }
  | {
      status: "ready";
      questionnaire: Questionnaire;
      answers: ProfileAnswers;
      result: ProfileResultData;
    };

/** O questionário, as respostas guardadas na aba e o perfil que elas indicam. */
export function useResultData(scope: QuestionnaireScope): ResultState {
  const { live } = useSession();
  const isHydrated = useHydrated();
  const marked = useProfileAnswers((state) => state.answers[scope]);
  const questionnaire = useQuestionnaire({ enabled: live });
  const answers =
    isHydrated && questionnaire.data
      ? toProfileAnswers(questionnaire.data.questions, marked)
      : null;
  const result = useProfileResult(questionnaire.data?.version, answers);

  if (!live || questionnaire.error || result.error) return { status: "error" };
  if (!questionnaire.data || !answers || !result.data) {
    return { status: "loading", questionCount: questionnaire.data?.questions.length ?? null };
  }
  return { status: "ready", questionnaire: questionnaire.data, answers, result: result.data };
}
