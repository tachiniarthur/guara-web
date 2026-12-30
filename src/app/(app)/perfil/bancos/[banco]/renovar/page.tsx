import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { PrototypeOnly } from "@/components/states/prototype-only";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { MobileActionBar } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Panel } from "@/components/ui/panel";
import {
  MalvoConsentDetails,
  MalvoConsentHeader,
} from "@/features/onboarding/components/malvo-consent";
import { bankFromSlug } from "@/features/onboarding/components/malvo-screens";
import type { BankBrand } from "@/lib/banks";
import { PROTOTYPE_PROFILE } from "@/features/perfil/prototype";

export function generateStaticParams() {
  return PROTOTYPE_PROFILE.banks.connections
    .filter((connection) => connection.health === "attention")
    .map((connection) => ({ banco: connection.id }));
}

const period = [
  { label: "Autorização atual até", value: "26/10/2026" },
  { label: "Nova autorização até", value: "23/09/2027" },
  { label: "Finalidade", value: "Organizar gastos e investimentos" },
  { label: "Via", value: "Open Finance Brasil" },
];

/** Renovar a autorização de um banco. Só no protótipo: a API ainda não renova conexões. */
export default async function RenovarPage({ params }: PageProps<"/perfil/bancos/[banco]/renovar">) {
  const { banco } = await params;
  return (
    <PrototypeOnly>
      <RenewConsent bank={bankFromSlug(banco)} />
    </PrototypeOnly>
  );
}

function RenewConsent({ bank }: { bank: BankBrand }) {
  const next = `/onboarding/bancos/${bank.id}/conectando`;
  const header = (
    <MalvoConsentHeader
      bank={bank}
      title={`Renovar autorização do ${bank.name}`}
      subtitle="A atual termina em 26 de outubro"
      intro={`Renovando agora, gastos, saldo e investimentos do ${bank.name} continuam chegando sem interrupção. Seu histórico não é apagado.`}
    />
  );
  const renew = (size: "md" | "xl", className?: string) => (
    <ButtonLink href={next} variant="primary" size={size} className={className}>
      <Icon name="external-link" size={18} />
      <span>Renovar no {bank.name}</span>
    </ButtonLink>
  );

  return (
    <Page
      padding="form"
      zoom={1.4}
      paddingClassName="pt-2 pb-30 lg:pb-12"
      className="gap-4.5 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Renovar autorização" close="/perfil" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Meu perfil", href: "/perfil" }, { label: `Renovar ${bank.name}` }]}
      />
      <DetailHeader title="Renovar autorização" />

      {/* Celular e tablet: tudo em sequência (no tablet, dentro de um card). */}
      <section className="flex flex-col gap-4.5 @tab:gap-4 @tab:rounded-card @tab:border @tab:border-line @tab:bg-card @tab:p-6 @desk:hidden">
        {header}
        <MalvoConsentDetails bankName={bank.name} period={period} />
      </section>

      {/* Desktop: o banco num card e os detalhes em três cards. */}
      <div className="hidden flex-col gap-6 @desk:flex">
        <Panel className="gap-3 p-6">{header}</Panel>
        <MalvoConsentDetails bankName={bank.name} period={period} cards />
      </div>

      <div className="hidden flex-wrap items-center justify-end gap-2.5 @tab:flex">
        <ButtonLink href="/perfil" variant="ghost" className="text-15">
          <span>Cancelar</span>
        </ButtonLink>
        {renew("md", "text-15")}
      </div>
      <MobileActionBar className="items-center">
        <ButtonLink href="/perfil" variant="ghost" size="xl">
          <span>Cancelar</span>
        </ButtonLink>
        {renew("xl", "grow")}
      </MobileActionBar>
    </Page>
  );
}
