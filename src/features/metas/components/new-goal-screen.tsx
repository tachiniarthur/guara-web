"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DetailList } from "@/components/ui/detail-list";
import { FormSection, SaveActions } from "@/components/ui/form-sections";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useSession } from "@/features/acesso/session";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { todayInSaoPaulo } from "@/lib/format";
import { useGoalDraft } from "@/stores/goal-draft";

import { getGoalErrorText } from "../goal-errors";
import {
  EMPTY_GOAL_FIELDS,
  readGoalFields,
  toDraftFields,
  toPreviewQuery,
  type GoalFields,
} from "../goal-input";
import { useCreateGoal, useGoalPreview } from "../goals-screen";
import { GoalBasicFields, GoalProgressFields } from "./goal-fields";

/** Nova meta. */
export function NewGoalScreen() {
  const router = useRouter();
  const createGoal = useCreateGoal();
  const [fields, setFields] = useState(getInitialFields);
  const [invalidText, setInvalidText] = useState<string | null>(null);
  const updateFields = (changes: Partial<GoalFields>) => setFields({ ...fields, ...changes });

  // O rascunho vale uma vez: a próxima meta nova abre em branco.
  useEffect(() => useGoalDraft.getState().setDraft(null), []);

  function save() {
    const result = readGoalFields(fields, { today: todayInSaoPaulo() });
    if ("error" in result) return setInvalidText(result.error);
    setInvalidText(null);
    createGoal.mutate(result.input, {
      onSuccess: (goal) => router.replace(`/metas/${goal.id}`),
    });
  }

  const errorText = invalidText ?? (createGoal.error ? getGoalErrorText(createGoal.error) : null);
  return (
    <Page
      padding="form"
      paddingClassName="pt-2 pb-30 lg:pb-12"
      className="gap-4.5 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Nova meta" close="/metas" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Metas", href: "/metas" }, { label: "Nova meta" }]}
      />
      <DetailHeader title="Nova meta" />
      <div className="flex flex-col gap-4.5 @tab:gap-5 @desk:grid @desk:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] @desk:items-start">
        <div className="contents @desk:flex @desk:min-w-0 @desk:flex-col @desk:gap-4">
          <FormSection title="A meta" className="@desk:gap-3.5">
            <GoalBasicFields fields={fields} onChange={updateFields} idPrefix="meta" />
          </FormSection>
          <FormSection title="Acompanhamento" className="@desk:gap-3.5">
            <GoalProgressFields fields={fields} onChange={updateFields} idPrefix="meta" />
          </FormSection>
        </div>
        <GoalPreviewPanel fields={fields} />
      </div>
      {errorText && (
        <Note icon="alert-triangle" tone="warning">
          {errorText}
        </Note>
      )}
      <SaveActions
        label="Criar meta"
        onSave={save}
        pending={createGoal.isPending}
        cancelHref="/metas"
      />
    </Page>
  );
}

/** Vazio ou, vindo do Simulador, com os números da simulação. */
function getInitialFields(): GoalFields {
  const { draft } = useGoalDraft.getState();
  return draft ? toDraftFields(draft) : EMPTY_GOAL_FIELDS;
}

/** Conta simples, sem rendimento (a meta criada traz a estimativa completa). */
function GoalPreviewPanel({ fields }: { fields: GoalFields }) {
  const { live } = useSession();
  const query = toPreviewQuery(fields, todayInSaoPaulo());
  const settledQuery = useDebouncedValue(query);
  const { data } = useGoalPreview(settledQuery, { enabled: live });
  const preview = query === null ? undefined : data;
  return (
    <Panel className="p-4 @tab:p-5.5 @desk:p-6">
      <PanelHeader
        title="Prévia"
        subtitle="Conta simples, sem rendimento"
        titleClassName="text-17 tracking-normal"
      />
      <DetailList
        items={[
          { label: "Falta juntar", value: preview?.remaining.formatted ?? "—" },
          { label: "Prazo", value: preview?.monthsLabel ?? "—" },
          { label: "Por mês, sem rendimento", value: preview?.monthly.formatted ?? "—" },
        ]}
      />
      <p className="m-0 text-13 leading-[1.55] text-caption">
        Depois de criar, a meta mostra o aporte estimado com rendimento e inflação.
      </p>
    </Panel>
  );
}
