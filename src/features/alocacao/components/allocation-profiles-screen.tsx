"use client";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Note } from "@/components/ui/note";
import { useSession } from "@/features/acesso/session";

import { PLACEHOLDER_ALLOCATION_PROFILES } from "../allocation-placeholders";
import { useAllocationProfiles, type AllocationProfiles } from "../allocation-screen";
import { ProfileTargetCard } from "./profile-target-card";

/** Os perfis do questionário, cada um com a carteira-alvo, e a carteira de hoje ao lado. */
export function AllocationProfilesScreen() {
  const { live } = useSession();
  const { data, error } = useAllocationProfiles({ enabled: live });
  const hasFailed = !live || error !== null;
  const isLoading = !hasFailed && !data;
  const title = data ? `Os ${data.countLabel}` : "Os perfis";
  const questionnaireAction = data?.current ? "Refazer o questionário" : "Responder o questionário";

  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={
        <MobileHeader
          title={title}
          subtitle="Carteira-alvo de cada perfil"
          back="/investimentos/alocacao"
          balanced
        />
      }
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[
          { label: "Investimentos", href: "/investimentos" },
          { label: "Alocação", href: "/investimentos/alocacao" },
          { label: title },
        ]}
      />
      <Skeleton active={isLoading}>
        <DetailHeader
          title={`${title} de investidor`}
          subtitle="Carteira-alvo de cada perfil, por classe"
          actions={
            <ButtonLink href="/perfil/investidor" variant="secondary" className="text-15">
              <span>{questionnaireAction}</span>
            </ButtonLink>
          }
        />
      </Skeleton>
      {isLoading && <LoadingStatus />}
      {hasFailed ? (
        <ErrorBlock />
      ) : (
        <Skeleton active={isLoading}>
          <ProfileTargets data={data ?? PLACEHOLDER_ALLOCATION_PROFILES} />
        </Skeleton>
      )}
      <ButtonLink
        href="/perfil/investidor"
        variant="secondary"
        size="lg"
        block
        className="@tab:hidden"
      >
        <span>{questionnaireAction}</span>
      </ButtonLink>
    </Page>
  );
}

function ProfileTargets({ data: { current, profiles } }: { data: AllocationProfiles }) {
  return (
    <>
      <p className="m-0 text-14 leading-[1.55] text-mist @tab:text-15 @desk:text-16">
        Cada perfil divide a carteira entre as classes. As barras mostram a sua carteira de hoje e a
        marca branca, o alvo de cada perfil.{" "}
        {current ? (
          <>
            O seu, definido pelo questionário em {current.answeredLabel}, é o{" "}
            <strong className="text-sand">{current.label}</strong>.
          </>
        ) : (
          "Você ainda não respondeu o questionário."
        )}
      </p>
      <div className="grid grid-cols-1 items-stretch gap-4 @tab:grid-cols-2 @desk:grid-cols-3 @desk:gap-5">
        {profiles.map((profile) => (
          <ProfileTargetCard key={profile.kind} profile={profile} />
        ))}
      </div>
      <Note icon="info-lg" tone="info">
        É só uma referência para comparar. O Guará não compra nem vende nada; você decide se e como
        ajustar.
      </Note>
    </>
  );
}
