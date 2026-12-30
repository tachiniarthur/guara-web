import { MobileHeader } from "@/components/layout/mobile-header";
import { ButtonLink } from "@/components/ui/button";
import { MobileActionBar } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { BankPicker } from "@/features/onboarding/components/bank-picker";
import { BankStepContinue } from "@/features/onboarding/components/bank-step-continue";
import {
  OnboardingActions,
  OnboardingIntro,
  OnboardingShell,
  stepFrame,
  OnboardingSteps,
} from "@/components/layout/onboarding-shell";
import { AccessPanel } from "@/features/onboarding/components/access-panel";

export default function ConectarBancosPage() {
  return (
    <OnboardingShell
      {...stepFrame}
      className="lg:gap-5"
      mobileTop={<MobileHeader back="/onboarding/plano" />}
      mobileActions={
        <MobileActionBar>
          <div className="grow">
            <BankStepContinue className="w-full" />
          </div>
        </MobileActionBar>
      }
    >
      <OnboardingSteps current={2} />
      <OnboardingIntro title="Conecte seus bancos">
        Pelo Open Finance Brasil. Conecte pelo menos um banco em seu nome: ele confirma o seu CPF.
        Você autoriza no app do banco e revoga quando quiser.
      </OnboardingIntro>
      <p className="m-0 flex items-start gap-2 text-13 leading-[1.55] text-caption">
        <Icon name="shield" size={16} />
        <span>
          Todos os bancos precisam estar no mesmo CPF da sua conta. Banco em outro CPF não é
          conectado.
        </span>
      </p>
      <BankPicker />
      <AccessPanel />
      <OnboardingActions>
        <ButtonLink href="/onboarding/plano" variant="secondary" size="xl">
          <span>Voltar</span>
        </ButtonLink>
        <div className="grow" />
        <BankStepContinue />
      </OnboardingActions>
    </OnboardingShell>
  );
}
