import { Button } from "@/components/ui/button";
import { ColorSwatch } from "@/components/ui/color-swatch";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";
import { cn } from "@/lib/utils";

import type { ProfileDifference, ProfileKind, ProfileOption } from "../investor-profile";
import { TweenDifference, TweenPercent } from "./tween-percent";

const ROW_CLASS = "grid grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_4.5rem] gap-2 border-b border-line";

type ProfileComparisonProps = {
  /** O perfil que vale agora (o indicado, ou o escolhido depois do termo). */
  base: ProfileOption;
  other: ProfileOption;
  /** De `base` para `other`, classe a classe. */
  differences: ProfileDifference["differences"];
  suggested: ProfileKind;
  onChoose: () => void;
  onClose: () => void;
};

/**
 * Comparação do perfil que vale com o que a pessoa abriu: para quem é cada um, quanto vai para
 * renda variável e alternativos e a diferença classe a classe. Daqui ela escolhe trocar (com o
 * termo) ou mantém o que vale.
 */
export function ProfileComparison({
  base,
  other,
  differences,
  suggested,
  onChoose,
  onClose,
}: ProfileComparisonProps) {
  const isBackToSuggested = other.kind === suggested;
  return (
    <Panel
      aria-label={`Comparação: ${base.label} e ${other.label}`}
      className="gap-4 border-sand/40 p-4.5 md:p-5.5 lg:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PanelHeader
          title={`${base.label} × ${other.label}`}
          subtitle="O que muda no alvo da carteira se você escolher outro perfil"
          titleClassName="text-18 tracking-normal"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar a comparação"
          className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-transparent text-sand hover:bg-shade"
        >
          <Icon name="x" size={16} />
        </button>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <ProfileSummary
          key={`base-${base.kind}`}
          profile={base}
          tag={base.kind === suggested ? "seu perfil (indicado)" : "seu perfil agora"}
        />
        <ProfileSummary
          key={`other-${other.kind}`}
          profile={other}
          tag={isBackToSuggested ? "indicado pelo questionário" : "o que você abriu"}
        />
      </div>
      <DifferenceTable base={base} other={other} differences={differences} />
      <div className="flex flex-wrap items-center gap-2.5">
        <Button variant="light" onClick={onChoose}>
          <span>
            {isBackToSuggested ? `Voltar ao ${other.label}` : `Escolher o perfil ${other.label}`}
          </span>
        </Button>
        <Button variant="ghost" onClick={onClose}>
          <span>Manter {base.label}</span>
        </Button>
      </div>
    </Panel>
  );
}

function ProfileSummary({ profile, tag }: { profile: ProfileOption; tag: string }) {
  return (
    <div className="flex animate-fade-in flex-col gap-1 rounded-tile bg-field px-4 py-3.5">
      <span className="text-12 font-bold tracking-[.06em] text-caption uppercase">{tag}</span>
      <strong className="font-display text-20">{profile.label}</strong>
      <span className="text-13 text-mist">{profile.description}</span>
      <span className="text-13 text-sand">
        <strong>
          <TweenPercent percent={profile.riskShare} />
        </strong>{" "}
        em renda variável e alternativos
      </span>
    </div>
  );
}

function DifferenceTable({
  base,
  other,
  differences,
}: Pick<ProfileComparisonProps, "base" | "other" | "differences">) {
  return (
    <div role="table" aria-label="Carteira-alvo classe a classe" className="flex flex-col">
      <div role="row" className={cn(ROW_CLASS, "pb-2 text-12 font-bold text-caption")}>
        <span role="columnheader">Classe</span>
        <span role="columnheader" className="text-right">
          {base.label}
        </span>
        <span role="columnheader" className="text-right">
          {other.label}
        </span>
        <span role="columnheader" className="text-right">
          Diferença
        </span>
      </div>
      {base.targets.map((target) => {
        const otherTarget = other.targets.find((item) => item.assetClass === target.assetClass);
        const points =
          differences.find((item) => item.assetClass === target.assetClass)?.points ?? 0;
        return (
          <div
            key={target.assetClass}
            role="row"
            className={cn(ROW_CLASS, "items-center py-2 text-13 last:border-b-0")}
          >
            <span role="cell" className="flex min-w-0 items-center gap-2">
              <ColorSwatch color={ASSET_CLASS_COLORS[target.assetClass]} />
              <span className="truncate">{target.label}</span>
            </span>
            <span role="cell" className="text-right tabular-nums">
              <TweenPercent percent={target.share} />
            </span>
            <span role="cell" className="text-right font-bold tabular-nums">
              {otherTarget && <TweenPercent percent={otherTarget.share} />}
            </span>
            <span
              role="cell"
              className={cn(
                "text-right font-bold text-caption tabular-nums transition-colors duration-300",
                points > 0 && "text-tucano",
                points < 0 && "text-arara",
              )}
            >
              <TweenDifference points={points} />
            </span>
          </div>
        );
      })}
    </div>
  );
}
