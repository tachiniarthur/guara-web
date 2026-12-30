import type { ReactNode } from "react";

import { NewUserScreen } from "@/components/states/new-user";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";

/** Investimentos de quem ainda não tem nenhuma posição. */
export function NewUserInvestments({ profileLabel }: { profileLabel: string | null }) {
  return (
    <NewUserScreen
      title="Investimentos"
      subtitle="Nenhuma posição ainda"
      sideGridOnTablet
      stats={[
        { label: "Patrimônio investido", hint: "nenhuma posição" },
        { label: "Rentabilidade no ano", hint: "sem histórico" },
        { label: "Proventos no ano", hint: "sem histórico" },
        { label: "Patrimônio total com bens", hint: "nenhum bem cadastrado" },
      ]}
      empty={{
        icon: "trending-up",
        title: "Sua carteira começa aqui",
        message:
          "Conecte banco ou corretora para trazer suas posições sozinhas, ou cadastre à mão o que não vem pelo Open Finance (ações, FIIs, cripto, imóveis e veículos).",
        actions: (
          <>
            <ButtonLink href="/onboarding/bancos" variant="primary" className="text-15">
              <span>Conectar banco</span>
            </ButtonLink>
            <ButtonLink href="/investimentos/novo" variant="secondary" className="text-15">
              <Icon name="plus" size={18} />
              <span>Cadastrar à mão</span>
            </ButtonLink>
          </>
        ),
      }}
      side={[
        <InfoPanel
          key="perfil"
          title="Perfil de investidor"
          subtitle={profileLabel ?? "Ainda não respondido"}
          text="Com o perfil, o Guará compara sua carteira com uma divisão-alvo e sugere ajustes."
          action={
            <ButtonLink href="/perfil/investidor" variant="secondary" block className="text-15">
              <span>{profileLabel ? "Ver meu perfil" : "Responder agora · 2 minutos"}</span>
            </ButtonLink>
          }
        />,
        <InfoPanel
          key="alertas"
          title="Alertas de preço"
          subtitle="Funcionam mesmo sem carteira"
          text="Escolha qualquer ação, FII ou cripto e o Guará avisa quando chegar no preço."
          action={
            <ButtonLink href="/alertas/novo-preco" variant="secondary" block className="text-15">
              <Icon name="plus" size={18} />
              <span>Criar alerta de preço</span>
            </ButtonLink>
          }
        />,
      ]}
    />
  );
}

function InfoPanel({
  title,
  subtitle,
  text,
  action,
}: {
  title: string;
  subtitle: string;
  text: string;
  action: ReactNode;
}) {
  return (
    <Panel className="p-4.5">
      <PanelHeader title={title} subtitle={subtitle} titleClassName="text-17 tracking-normal" />
      <p className="m-0 text-14 leading-[1.55] text-mist">{text}</p>
      {action}
    </Panel>
  );
}
