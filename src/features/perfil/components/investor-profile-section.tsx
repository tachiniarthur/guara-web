import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

import type { ProfileScreenData } from "../profile-screen";

const NO_PROFILE = {
  label: "Você ainda não tem perfil",
  detail: "Leva 2 minutos e compara a sua carteira com um alvo",
};

/** O perfil de investidor que vale hoje, ou o convite para responder o questionário. */
export function InvestorProfileSection({
  profile,
}: {
  profile: ProfileScreenData["investorProfile"];
}) {
  const { label, detail } = profile ?? NO_PROFILE;
  return (
    <div className="flex flex-col gap-3.5 @tab:flex-row @tab:items-center @tab:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#172838] text-arara">
          <Icon name="shield" />
        </span>
        <div className="flex grow flex-col leading-[1.35]">
          <strong>{label}</strong>
          <span className="text-13 text-caption">{detail}</span>
        </div>
      </div>
      <ButtonLink href="/perfil/investidor" variant="secondary" className="@tab:shrink-0">
        <span>{profile ? "Refazer questionário" : "Responder questionário"}</span>
      </ButtonLink>
    </div>
  );
}
