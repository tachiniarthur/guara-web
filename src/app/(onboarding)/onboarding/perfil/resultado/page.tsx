import { OnboardingShell, stepFrame } from "@/components/layout/onboarding-shell";
import { ProfileResult } from "@/features/perfil-investidor/components/profile-result";
import { ResultHeader } from "@/features/perfil-investidor/components/result-header";

/** Resultado do perfil: o indicado pela API e, ao continuar, o perfil gravado na conta. */
export default function ResultadoPerfilPage() {
  return (
    <OnboardingShell {...stepFrame} className="gap-5" mobileTop={<ResultHeader />}>
      <ProfileResult />
    </OnboardingShell>
  );
}
