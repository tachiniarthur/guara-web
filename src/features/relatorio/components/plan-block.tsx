import { StateBlock } from "@/components/states/state-block";
import { ButtonLink } from "@/components/ui/button";

/** O período escolhido passa do histórico do plano atual. */
export function ReportPlanBlock() {
  return (
    <StateBlock
      icon="lock"
      title="Esse período faz parte de outro plano"
      action={
        <ButtonLink href="/perfil/planos" size="md">
          <span>Ver planos</span>
        </ButtonLink>
      }
    >
      Seu plano mostra o mês atual. Escolha outro período ou conheça os planos com o histórico
      completo.
    </StateBlock>
  );
}
