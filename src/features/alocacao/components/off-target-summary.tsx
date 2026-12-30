import type { AllocationView } from "../allocation-screen";

/** "Fora do alvo em 2 de 4 classes. A maior diferença é Renda variável, 12,1 p.p. acima." */
export function OffTargetSummary({
  allocation: { profile, offTarget },
  hidesBiggest,
}: {
  allocation: AllocationView;
  /** Coluna estreita: só a contagem. */
  hidesBiggest?: boolean;
}) {
  if (!profile) return null;
  const { count, countLabel, biggest } = offTarget;
  if (count === 0) {
    return (
      <p className="m-0 text-13 text-mist">
        <strong className="text-sand">Todas as classes</strong> estão dentro do alvo.
      </p>
    );
  }
  return (
    <p className="m-0 text-13 text-mist">
      Fora do alvo em <strong className="text-sand">{countLabel} classes</strong>.
      {biggest && !hidesBiggest && (
        <>
          {" "}
          A maior diferença é <strong className="text-tucano">{biggest.label}</strong>,{" "}
          <strong className="text-sand">{biggest.distanceLabel}</strong>.
        </>
      )}
    </p>
  );
}
