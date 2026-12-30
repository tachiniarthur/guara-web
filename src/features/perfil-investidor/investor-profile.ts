import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError, apiRequest, getErrorMessage } from "@/lib/api";
import type {
  QuestionnaireScreenDtoOutput,
  ProfileResultDtoOutput,
} from "@/lib/api-contract/types.gen";
import {
  zInvestorProfileDtoOutput,
  zQuestionnaireScreenDtoOutput,
  zProfileResultDtoOutput,
} from "@/lib/api-contract/zod.gen";
import { apiQuery, invalidateApi } from "@/lib/api-query";

import type { ProfileAnswers } from "./answers";

export type Questionnaire = QuestionnaireScreenDtoOutput;
export type Question = Questionnaire["questions"][number];
export type CurrentProfile = NonNullable<Questionnaire["current"]>;
export type ProfileResultData = ProfileResultDtoOutput;
export type ProfileOption = ProfileResultData["profiles"][number];
export type ProfileKind = ProfileOption["kind"];
export type ProfileTarget = ProfileOption["targets"][number];
export type ProfileDifference = ProfileResultData["comparisons"][number];

const RESULT_KEY = ["investor-profile-result"] as const;

/** As perguntas, os perfis e o perfil que vale hoje (`current: null` se nunca respondeu). */
export function useQuestionnaire({ enabled }: { enabled: boolean }) {
  return useQuery(
    apiQuery("/v1/screens/investor-profile", zQuestionnaireScreenDtoOutput, { enabled }),
  );
}

/** O perfil que as respostas indicam e a comparação entre os perfis, sem gravar nada. */
export function useProfileResult(version: string | undefined, answers: ProfileAnswers | null) {
  return useQuery({
    queryKey: [...RESULT_KEY, version, answers],
    queryFn: ({ signal }) =>
      apiRequest("/v1/screens/investor-profile/result", zProfileResultDtoOutput, {
        method: "POST",
        body: { questionnaireVersion: version, answers },
        signal,
      }),
    enabled: Boolean(version && answers),
    staleTime: Infinity,
  });
}

type SaveProfileInput = {
  version: string;
  answers: ProfileAnswers;
  /** Outro perfil escolhido pela pessoa no lugar do indicado, com o termo aceito. */
  chosenProfile: ProfileKind | null;
};

/** Grava o perfil (e conclui a etapa do onboarding); a alocação passa a usar o alvo dele. */
export function useSaveProfile() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ version, answers, chosenProfile }: SaveProfileInput) =>
      apiRequest("/v1/investor-profile", zInvestorProfileDtoOutput, {
        method: "POST",
        body: {
          questionnaireVersion: version,
          answers,
          ...(chosenProfile ? { chosenProfile, acceptedChangeTerm: true } : {}),
        },
      }),
    onSuccess: () => {
      void invalidateApi(client, "/v1/investor-profile", "/v1/investments", "/v1/onboarding");
      // O resultado compara com o perfil que valia antes: na próxima vez, busca de novo.
      void client.invalidateQueries({ queryKey: RESULT_KEY, refetchType: "none" });
    },
  });
}

export function saveProfileErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.code === "validation_failed") {
    return "O questionário mudou desde que você respondeu. Refaça as perguntas, por favor.";
  }
  return getErrorMessage(error, "Não deu para salvar o perfil. Tente de novo.");
}
