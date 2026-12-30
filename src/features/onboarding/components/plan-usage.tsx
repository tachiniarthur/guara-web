import { Icon } from "@/components/ui/icon";

import type { PlanBanks } from "../use-plan-banks";

const bankWord = (count: number) => (count === 1 ? "banco" : "bancos");

/** Quantos bancos o plano deixa e o que fazer quando chega ou passa do limite. */
export function PlanUsage({ count, plan }: { count: number; plan: PlanBanks }) {
  const { planName, limit } = plan;
  if (count > limit) {
    const extra = count - limit;
    return (
      <p
        role="alert"
        className="m-0 flex items-start gap-2.5 rounded-tile bg-urucum-bg px-3.5 py-3 text-14 leading-normal text-sand"
      >
        <span className="mt-px text-urucum">
          <Icon name="alert-triangle" size={18} />
        </span>
        <span>
          O plano {planName} inclui{" "}
          <strong>
            {limit} {bankWord(limit)}
          </strong>{" "}
          e há {count} conectados. Desconecte {extra} {bankWord(extra)} para continuar, ou volte e
          escolha um plano maior.
        </span>
      </p>
    );
  }
  return (
    <p className="m-0 text-14 text-mist">
      <strong className="text-sand">
        {count} de {limit}
      </strong>{" "}
      {bankWord(limit)}
      {count === limit
        ? `: você chegou ao limite do plano ${planName}. Para conectar outro, desconecte um ou troque de plano depois, em Meu perfil.`
        : ` do plano ${planName}. Dá para conectar ${limit - count === 1 ? "mais 1" : "mais"} agora ou depois.`}
    </p>
  );
}
