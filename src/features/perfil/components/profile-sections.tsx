"use client";

import { Suspense, type ReactNode } from "react";

import { ErrorBlock } from "@/components/states/state-block";
import { Panel } from "@/components/ui/panel";
import { useSession } from "@/lib/session";

import { useProfileScreen, type ProfileScreenData } from "../profile-screen";
import { PROTOTYPE_PROFILE } from "../prototype";
import { BanksSection } from "./banks-section";
import { DisconnectDialog } from "./disconnect-dialog";
import { InvestorProfileSection } from "./investor-profile-section";
import { ProfileDataForm } from "./profile-data-form";
import { SectionRow } from "./section-row";

/** Os blocos de Meu perfil: dados da conta, perfil de investidor e bancos conectados. */
export function ProfileSections() {
  const { live } = useSession();
  const query = useProfileScreen({ enabled: live });
  const profile = live ? query.data : PROTOTYPE_PROFILE;

  if (!profile && query.error) {
    return (
      <Panel>
        <ErrorBlock />
      </Panel>
    );
  }
  const whenLoaded = (render: (data: ProfileScreenData) => ReactNode) =>
    profile ? render(profile) : <SectionLoading />;

  return (
    <>
      <SectionRow title="Seus dados" description="Como o Guará chama você e como falamos com você.">
        {whenLoaded(({ account }) => (
          <ProfileDataForm account={account} />
        ))}
      </SectionRow>
      <SectionRow
        title="Perfil de investidor"
        description="Usado só em Investimentos, para comparar sua carteira com uma divisão-alvo."
      >
        {whenLoaded(({ investorProfile }) => (
          <InvestorProfileSection profile={investorProfile} />
        ))}
      </SectionRow>
      <SectionRow
        title="Bancos conectados"
        description="Status, permissões e validade de cada conexão pelo Open Finance."
      >
        {whenLoaded(({ banks }) => (
          <BanksSection banks={banks} />
        ))}
      </SectionRow>
      {!live && (
        <Suspense>
          <DisconnectDialog banks={PROTOTYPE_PROFILE.banks} />
        </Suspense>
      )}
    </>
  );
}

const SectionLoading = () => (
  <p role="status" className="m-0 text-14 text-mist">
    Carregando…
  </p>
);
