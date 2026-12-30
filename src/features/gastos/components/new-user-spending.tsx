import { NewUserScreen, PreviewListPanel } from "@/components/states/new-user";
import { ButtonLink } from "@/components/ui/button";
import { GuaraTip } from "@/components/ui/guara-tip";
import { Icon } from "@/components/ui/icon";

/** Gastos de quem ainda não conectou banco. */
export function NewUserSpending() {
  return (
    <NewUserScreen
      title="Gastos"
      subtitle="Nenhum banco conectado"
      stats={[
        { label: "Saídas do mês", hint: "sem lançamentos" },
        { label: "Entradas do mês", hint: "sem lançamentos" },
        { label: "Lançamentos", hint: "nenhum ainda" },
        { label: "Assinaturas detectadas", hint: "nenhuma ainda" },
      ]}
      empty={{
        icon: "wallet",
        title: "Seus gastos aparecem aqui",
        message:
          "Conecte um banco e o Guará organiza cada lançamento em categorias, mostra o ritmo do mês e avisa antes de passar do teto.",
        actions: (
          <ButtonLink href="/onboarding/bancos" variant="forest" className="text-15">
            <Icon name="plus" size={18} />
            <span>Conectar banco</span>
          </ButtonLink>
        ),
      }}
      side={[
        <GuaraTip key="tip" named>
          Assim que os dados chegarem, eu mostro para onde foi cada real, sem julgar.
        </GuaraTip>,
        <PreviewListPanel
          key="exemplo"
          title="Exemplo do que você vai ver"
          items={[
            {
              icon: "tag",
              title: "Alimentação",
              description: "mercado, restaurantes e delivery",
              value: "—",
            },
            {
              icon: "car-front",
              title: "Transporte",
              description: "app, combustível e ônibus",
              value: "—",
            },
            {
              icon: "repeat-alt",
              title: "Assinaturas",
              description: "detectadas sozinhas",
              value: "—",
            },
          ]}
          note="Valores aparecem depois da primeira sincronização."
        />,
      ]}
    />
  );
}
