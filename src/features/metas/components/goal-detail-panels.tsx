import type { ReactNode } from "react";

import { DetailList } from "@/components/ui/detail-list";
import { Icon, type IconName } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { MataCard } from "@/components/ui/mata-card";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Tag } from "@/components/ui/tag";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { GoalView } from "../goals-screen";
import { GOAL_STATUS_TONES } from "./goal-status";

const COMPLETE_PERCENT = 100;

export function GoalProgressCard({ goal }: { goal: GoalView }) {
  return (
    <MataCard className="gap-2.5">
      <div className="flex items-center gap-2.5">
        <span className="grow text-14 text-[#C5D8CB]">Guardado</span>
        <Tag tone={GOAL_STATUS_TONES[goal.status]} status>
          {goal.statusLabel}
        </Tag>
      </div>
      <span className="font-display text-36 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
        {goal.saved.formatted}
        <span className="text-16 font-medium text-mist">{` de ${goal.target.formatted}`}</span>
      </span>
      <div aria-hidden="true" className="relative h-3 rounded-md bg-[rgba(11,17,14,.55)]">
        <div
          className="h-3 origin-left animate-grow-x rounded-md bg-folha"
          style={{ width: barWidth(goal.progressPct) }}
        />
        {goal.milestones
          .filter(({ percent }) => percent < COMPLETE_PERCENT)
          .map(({ percent, isReached }) => (
            <span
              key={percent}
              className={cn(
                "absolute -top-[3px] h-4.5 w-0.5 rounded-[1px]",
                isReached ? "bg-sand" : "bg-sand/50",
              )}
              style={{ left: `calc(${percent}% - 1px)` }}
            />
          ))}
      </div>
      <span className="text-14 text-[#E4EEE6]">
        {`${goal.progressPct}% · faltam `}
        <strong className="text-white">{goal.remaining.formatted}</strong>
        {` · até ${goal.targetDateLabel} (${goal.timeLeftLabel})`}
      </span>
    </MataCard>
  );
}

export function GoalPacePanel({ goal }: { goal: GoalView }) {
  const targetToday = goal.targetToday && {
    label: "Alvo em valores de hoje",
    value: goal.targetToday.formatted,
  };
  return (
    <GoalPanel title="Quanto guardar" subtitle="Estimativa da API pelas premissas padrão">
      <DetailList
        items={[
          { label: "Por mês, em valores de hoje", value: goal.monthlyLabel },
          ...(targetToday ? [targetToday] : []),
          ...goal.assumptions,
        ]}
      />
      {goal.assumptionsReason && (
        <p className="m-0 text-13 leading-[1.55] text-caption">{goal.assumptionsReason}</p>
      )}
      <p className="m-0 text-12 leading-[1.5] text-caption">{goal.disclaimer}</p>
    </GoalPanel>
  );
}

/** De onde vem o guardado: o valor que a pessoa informa ou as posições da carteira. */
export function GoalSourcePanel({ goal }: { goal: GoalView }) {
  if (goal.source === "manual") {
    return (
      <GoalPanel title="Acompanhamento" subtitle="Valor informado por você">
        <p className="m-0 text-14 leading-[1.55] text-mist">
          O guardado é o valor que você informa. Corrija sempre que guardar mais.
        </p>
      </GoalPanel>
    );
  }
  return (
    <GoalPanel title="Posições da meta" subtitle="O guardado é a soma do valor delas">
      <RowList>
        {goal.positions.map((position, index) => (
          <ListRow
            key={position.id}
            title={position.name}
            href={`/investimentos/${position.id}`}
            value={position.value.formatted}
            divider={index < goal.positions.length - 1}
          />
        ))}
      </RowList>
      {goal.unvaluedPositionsNote && (
        <Note icon="alert-triangle" tone="warning">
          {goal.unvaluedPositionsNote}
        </Note>
      )}
    </GoalPanel>
  );
}

export function GoalMilestonesPanel({ milestones }: Pick<GoalView, "milestones">) {
  return (
    <GoalPanel title="Marcos" subtitle="Pelo guardado de hoje">
      <RowList>
        {milestones.map((milestone, index) => (
          <ListRow
            key={milestone.percent}
            title={milestone.title}
            meta={milestone.isReached ? "alcançado" : "ainda não"}
            leading={
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full",
                  milestone.isReached ? "bg-folha-bg text-folha" : "bg-shade text-caption",
                )}
              >
                <Icon name={getMilestoneIcon(milestone)} size={16} />
              </span>
            }
            divider={index < milestones.length - 1}
          />
        ))}
      </RowList>
    </GoalPanel>
  );
}

function getMilestoneIcon({ percent, isReached }: GoalView["milestones"][number]): IconName {
  if (isReached) return "check";
  return percent === COMPLETE_PERCENT ? "target" : "flag";
}

function GoalPanel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <Panel className="p-4.5 @tab:p-5.5">
      <PanelHeader
        title={title}
        subtitle={subtitle}
        titleClassName="text-17 tracking-normal @tab:text-19"
      />
      {children}
    </Panel>
  );
}
