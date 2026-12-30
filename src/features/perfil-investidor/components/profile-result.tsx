"use client";

import { useRouter } from "next/navigation";

import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";

import { saveProfileErrorMessage, useSaveProfile } from "../investor-profile";
import { useResultData } from "../use-result-data";
import { ProfileResultView } from "./profile-result-view";
import { RequireEarlierAnswers } from "./require-earlier-answers";

/** Resultado do perfil no onboarding; "Continuar" grava o perfil e segue para os avisos. */
export function ProfileResult() {
  const router = useRouter();
  const data = useResultData("onboarding");
  const save = useSaveProfile();

  if (data.status === "error") return <ErrorBlock />;
  if (data.status === "loading") {
    return (
      <>
        {data.questionCount !== null && (
          <RequireEarlierAnswers before={data.questionCount + 1} scope="onboarding" />
        )}
        <LoadingStatus />
      </>
    );
  }

  return (
    <ProfileResultView
      result={data.result}
      isSaving={save.isPending}
      error={save.error && saveProfileErrorMessage(save.error)}
      onContinue={(chosenProfile) =>
        save.mutate(
          { version: data.questionnaire.version, answers: data.answers, chosenProfile },
          { onSuccess: () => router.push("/onboarding/avisos") },
        )
      }
    />
  );
}
