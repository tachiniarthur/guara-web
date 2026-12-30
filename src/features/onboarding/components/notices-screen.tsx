"use client";

import { useSearchParams } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import {
  OnboardingActions,
  OnboardingIntro,
  OnboardingShell,
  OnboardingSteps,
  stepFrame,
} from "@/components/layout/onboarding-shell";
import { DeviceNotificationsAlert } from "@/components/states/device-notifications-alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { CheckboxRow, Legend, MobileActionBar } from "@/components/ui/form";
import { GuaraTip } from "@/components/ui/guara-tip";
import { Note } from "@/components/ui/note";
import { getErrorMessage } from "@/lib/api";
import { useSession } from "@/lib/session";

import { useNoticeChannels } from "../use-notice-channels";

/**
 * No protótipo, `?permissao=bloqueada` mostra as notificações bloqueadas no aparelho. Precisa de um
 * `Suspense` em volta.
 */
export function NoticesFromAddress() {
  const { live } = useSession();
  const isBlocked = useSearchParams().get("permissao") === "bloqueada" && !live;
  return <NoticesScreen isBlocked={isBlocked} />;
}

/** Onboarding 4 · Avisos: como o Guará avisa (celular e e-mail) e, depois, o painel. */
export function NoticesScreen({ isBlocked = false }: { isBlocked?: boolean }) {
  const { channels, setChannels, finish, isFinishing, error } = useNoticeChannels();
  const finishLabel = isFinishing ? "Abrindo o painel…" : "Ir para o painel";

  return (
    <OnboardingShell
      {...stepFrame}
      className="lg:gap-5"
      mobileTop={<MobileHeader back="/onboarding/perfil/resultado" />}
      mobileActions={
        <MobileActionBar>
          <Button variant="primary" size="xl" block disabled={isFinishing} onClick={finish}>
            <span>{finishLabel}</span>
          </Button>
        </MobileActionBar>
      }
    >
      <OnboardingSteps current={4} />
      <OnboardingIntro title="Como quer ser avisado?">
        O Guará acompanha seus tetos, alertas de preço e compras fora do padrão, e avisa você assim
        que algo precisar da sua atenção.
      </OnboardingIntro>
      <GuaraTip named>
        Pode me perguntar qualquer coisa sobre o seu dinheiro no chat: gastos, investimentos, metas
        ou simulações.
      </GuaraTip>
      <fieldset className="m-0 flex flex-col border-none p-0">
        <Legend className="mb-1.5 text-16">Canais de aviso</Legend>
        {isBlocked && <DeviceNotificationsAlert />}
        <CheckboxRow
          id="aviso-celular"
          label="Notificação no celular"
          description="Tetos, alertas de preço e compras fora do padrão"
          checked={channels.pushEnabled && !isBlocked}
          onCheckedChange={(pushEnabled) => setChannels({ pushEnabled })}
          disabled={isBlocked}
        />
        <CheckboxRow
          id="aviso-email"
          label="E-mail"
          description="Os mesmos avisos, na sua caixa de entrada"
          checked={channels.emailEnabled}
          onCheckedChange={(emailEnabled) => setChannels({ emailEnabled })}
        />
      </fieldset>
      {error && (
        <Note icon="alert-triangle" tone="warning">
          {getErrorMessage(error, "Não deu para salvar os avisos agora. Tente de novo.")}
        </Note>
      )}
      <OnboardingActions>
        <ButtonLink href="/onboarding/perfil/resultado" variant="secondary" size="xl">
          <span>Voltar</span>
        </ButtonLink>
        <div className="grow" />
        <Button variant="primary" size="xl" disabled={isFinishing} onClick={finish}>
          <span>{finishLabel}</span>
        </Button>
      </OnboardingActions>
    </OnboardingShell>
  );
}
