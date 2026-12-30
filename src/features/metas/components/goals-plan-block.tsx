import { StateBlock } from "@/components/states/state-block";
import { ButtonLink } from "@/components/ui/button";

/** Metas não fazem parte do plano atual. */
export function GoalsPlanBlock({ variant }: { variant?: "forest" }) {
  return (
    <StateBlock
      icon="lock"
      title="Metas fazem parte de outro plano"
      action={
        <ButtonLink
          href="/perfil/planos"
          variant={variant}
          size="md"
          className={variant && "text-15"}
        >
          <span>Ver planos</span>
        </ButtonLink>
      }
    >
      Com metas, o Guará mostra quanto você já tem, quanto falta e quanto guardar por mês.
    </StateBlock>
  );
}
