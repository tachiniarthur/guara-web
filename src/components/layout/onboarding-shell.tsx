import type { CSSProperties, ReactNode } from "react";

import { BrandLogo } from "@/components/layout/brand";
import { Icon, type IconName } from "@/components/ui/icon";
import { MataArtLive } from "@/components/ui/mata-art-live";
import { cn } from "@/lib/utils";

const HIGHLIGHTS: { icon: IconName; text: string }[] = [
  {
    icon: "shield",
    text: "Open Finance Brasil: você autoriza no app do banco e pode revogar quando quiser.",
  },
  { icon: "eye", text: "Nunca pedimos a senha do seu banco e nunca movimentamos seu dinheiro." },
  { icon: "chat", text: "Pergunte do seu jeito. O Guará responde." },
];

/** Textura da mata (vetor) com degradê escuro por cima, preenchendo o contêiner. */
export function MataPhoto({
  position = "center",
  overlay = "linear-gradient(180deg, rgba(11,17,14,0.15) 0%, rgba(11,17,14,0.35) 55%, #0B110E 100%)",
}: {
  position?: "center" | "right" | "top";
  overlay?: string;
}) {
  // A mata das telas de entrada é viva: as lâminas flutuam e acompanham o ponteiro.
  return (
    <>
      <MataArtLive className="absolute inset-0 size-full" align={position} />
      <span aria-hidden="true" className="absolute inset-0" style={{ background: overlay }} />
    </>
  );
}

function Wordmark({ size, className }: { size: number; className?: string }) {
  return (
    <span
      className={cn("font-display font-extrabold tracking-[-0.02em]", className)}
      style={{ fontSize: `${size / 16}rem` }}
    >
      guará
    </span>
  );
}

/** Painel lateral do desktop: marca, promessa e garantias, com a mata ao pé. */
export function OnboardingAside() {
  return (
    <aside className="relative hidden h-dvh w-[35rem] shrink-0 flex-col justify-between overflow-hidden bg-shade p-14 text-sand lg:flex">
      <div className="relative z-10 flex items-center gap-3">
        <BrandLogo size={64} />
        <Wordmark size={34} />
      </div>
      {/* Texto na frente da foto: em janelas baixas a mata sobe até ele. */}
      <div className="relative z-10 flex flex-col gap-7">
        <p className="m-0 font-display text-40 leading-[1.2] font-extrabold tracking-[-0.01em]">
          Seu dinheiro organizado em um só lugar.
        </p>
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {HIGHLIGHTS.map((item) => (
            <li key={item.icon} className="flex items-start gap-3 text-15 leading-normal text-mist">
              <span className="mt-0.5 text-sand">
                <Icon name={item.icon} />
              </span>
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[min(40rem,62dvh)] overflow-hidden"
      >
        <MataPhoto
          position="center"
          overlay="linear-gradient(180deg, #1A241F 0%, rgba(26,36,31,0) 35%, rgba(26,36,31,0.5) 100%)"
        />
      </div>
      <span className="relative z-10 self-start rounded-full bg-[rgba(11,17,14,0.78)] px-3 py-1.5 text-13 text-sand">
        Conexão bancária pelo Open Finance · Cotações da bolsa
      </span>
    </aside>
  );
}

/** Faixa da mata no topo (tablet: logo centralizado; mobile da boas-vindas: logo à esquerda). */
export function MataBanner({ variant }: { variant: "tablet" | "mobile" }) {
  const tablet = variant === "tablet";
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-mata",
        tablet ? "hidden h-[13.125rem] md:block lg:hidden" : "mb-4 h-[11.25rem] md:hidden",
      )}
    >
      <MataPhoto />
      <div
        className={cn(
          "relative flex",
          tablet ? "justify-center pt-10" : "items-center gap-2.5 px-4 py-7",
        )}
      >
        <div className="flex items-center gap-2.5">
          <BrandLogo size={54} />
          <Wordmark size={30} className="text-white" />
        </div>
      </div>
    </div>
  );
}

/**
 * Largura e ampliação comuns às 4 etapas do onboarding (plano, bancos, perfil e avisos):
 * as mesmas do resultado do perfil, para a tela não mudar de largura de uma etapa para outra.
 */
export const stepFrame = {
  zoom: 1.19,
  desktopWidth: "lg:max-w-[64rem]",
  tabletWidth: "md:w-[40rem]",
} as const;

type OnboardingShellProps = {
  /** Topo do mobile (cabeçalho com voltar ou a faixa da mata). */
  mobileTop: ReactNode;
  /** Barra fixa de ações no mobile. */
  mobileActions?: ReactNode;
  /** Largura máxima do conteúdo no desktop (padrão 40rem, 640px). */
  desktopWidth?: string;
  /** Largura do card no tablet (padrão 37.5rem, 600px). */
  tabletWidth?: string;
  /** Ampliação do conteúdo no desktop (padrão 1.6); ver `zoom-area` em globals.css. */
  zoom?: number;
  /** Espaço entre blocos no mobile (22px por padrão). */
  className?: string;
  children: ReactNode;
};

/**
 * Molde das telas de entrada, sem o app shell. Desktop: painel lateral e formulário à direita.
 * Tablet: faixa da mata e um card de 600px sobreposto. Mobile: tela cheia com ações fixas no rodapé.
 */
export function OnboardingShell({
  mobileTop,
  mobileActions,
  desktopWidth = "lg:max-w-[40rem]",
  tabletWidth = "md:w-[37.5rem]",
  zoom = 1.6,
  className,
  children,
}: OnboardingShellProps) {
  return (
    <div className="min-h-dvh lg:flex lg:h-dvh">
      <OnboardingAside />
      <MataBanner variant="tablet" />
      {mobileTop}
      <div className="lg:flex lg:grow lg:flex-col lg:items-center lg:overflow-y-auto lg:px-20 lg:py-10">
        <main
          className={cn(
            "flex stagger flex-col gap-5.5 px-4 pt-2 pb-35",
            "md:relative md:mx-auto md:-mt-[4.375rem] md:mb-10 md:gap-6.5 md:rounded-card md:border md:border-line md:bg-card md:p-10",
            "lg:my-auto lg:w-full lg:zoom-area lg:gap-7 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0",
            tabletWidth,
            desktopWidth,
            className,
          )}
          style={{ "--zoom": zoom } as CSSProperties}
        >
          {children}
        </main>
      </div>
      {mobileActions}
    </div>
  );
}

const STEPS = ["Plano", "Bancos", "Perfil", "Avisos"] as const;

/** Etapas do onboarding, com a atual (a partir de 1) em destaque. */
export function OnboardingSteps({ current }: { current: number }) {
  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-13 text-mist">
        Etapa {current} de {STEPS.length}
      </span>
      <ol className="m-0 flex list-none gap-2 p-0">
        {STEPS.map((step, i) => {
          const n = i + 1;
          return (
            <li
              key={step}
              aria-current={n === current ? "step" : undefined}
              className="flex flex-1 flex-col gap-1.5"
            >
              <span
                aria-hidden="true"
                className={cn("h-1 rounded-[2px]", n <= current ? "bg-sand" : "bg-line")}
              />
              <span
                className={cn(
                  "text-12",
                  n === current
                    ? "font-bold text-sand"
                    : n < current
                      ? "font-medium text-sand"
                      : "font-medium text-caption",
                )}
              >
                {`${n}. ${step}`}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Título e texto de apoio de cada etapa. */
export function OnboardingIntro({
  title,
  children,
  titleClassName,
}: {
  title: string;
  children: ReactNode;
  titleClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <h1
        className={cn(
          "m-0 font-display text-26 leading-[1.2] font-extrabold tracking-[-0.01em] md:text-30",
          titleClassName,
        )}
      >
        {title}
      </h1>
      <p className="m-0 text-16 leading-[1.6] text-mist">{children}</p>
    </div>
  );
}

/** Ações no fim do card (tablet e desktop). */
export function OnboardingActions({ children }: { children: ReactNode }) {
  return <div className="hidden gap-2.5 md:flex">{children}</div>;
}

/** Título e apoio das telas de entrada (26 no celular, 30 a partir do tablet). */
export function AccessIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="m-0 font-display text-26 leading-[1.2] font-extrabold tracking-[-0.01em] md:text-30">
        {title}
      </h1>
      <p className="m-0 text-15 leading-[1.55] text-mist">{children}</p>
    </div>
  );
}

/**
 * Moldura das telas de entrada (entrar, criar conta, código, senha). A largura é a da boas-vindas:
 * o bloco não muda de tamanho entre elas.
 */
export function AccessShell({ children }: { children: ReactNode }) {
  return (
    <OnboardingShell
      mobileTop={<MataBanner variant="mobile" />}
      zoom={1.6}
      desktopWidth="lg:max-w-[40rem]"
      tabletWidth="md:w-[37.5rem]"
      className="gap-5 pb-10 md:gap-6.5 lg:gap-5.5"
    >
      {children}
    </OnboardingShell>
  );
}
