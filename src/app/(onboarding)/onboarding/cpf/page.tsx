import { AccessShell } from "@/components/layout/onboarding-shell";
import { CpfStep } from "@/features/onboarding/components/cpf-step";

export default function CpfPage() {
  return (
    <AccessShell>
      <CpfStep />
    </AccessShell>
  );
}
