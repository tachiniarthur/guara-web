import type { ReactNode } from "react";

import { OFFLINE_NOTE, type ScreenState } from "@/components/states/screen-state";
import { ErrorBlock, NoDataBlock } from "@/components/states/state-block";

import type { ReportScreenData } from "../report-screen";

export type ReportCardProps = { report: ReportScreenData; state: ScreenState | null };

/** O que ocupa o card fora do normal: erro grande ou "—" (o card principal passa o próprio vazio). */
export function getCardReplacement(state: ScreenState | null, empty?: ReactNode): ReactNode {
  if (state === "erro") return <ErrorBlock />;
  return state === "vazio" ? (empty ?? <NoDataBlock />) : null;
}

/** O subtítulo do card; sem internet, de quando são os dados guardados. */
export function CardSubtitle({
  state,
  children,
}: {
  state: ScreenState | null;
  children: ReactNode;
}) {
  if (state !== "sem-internet") return children;
  return <span className="text-tucano">{OFFLINE_NOTE}</span>;
}
