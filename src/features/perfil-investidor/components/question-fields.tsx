"use client";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";
import { useProfileAnswers, type QuestionnaireScope } from "@/stores/profile-answers";

import type { Question } from "../investor-profile";

type QuestionFieldsProps = {
  question: Question;
  number: number;
  /** De qual questionário são as respostas (onboarding ou refazer). */
  scope: QuestionnaireScope;
  /** Linha acima do enunciado ("Pergunta 1 de 6"). */
  kicker: string;
  /** Corpo do enunciado (24 no celular, 28 a partir do tablet por padrão). */
  legendClassName?: string;
};

/** Uma pergunta do questionário: enunciado, as opções em cards e o "por que". */
export function QuestionFields({
  question,
  number,
  scope,
  kicker,
  legendClassName = "md:text-28 md:font-extrabold",
}: QuestionFieldsProps) {
  // Começa sem nada marcado: a pessoa escolhe (e só avança escolhendo).
  const chosenOption = useProfileAnswers((state) => state.answers[scope][number]);
  const answer = useProfileAnswers((state) => state.answer);

  return (
    <>
      <fieldset className="m-0 flex flex-col gap-2.5 border-none p-0">
        <legend className="mb-4 p-0">
          <span className="mb-2 block text-13 text-caption">{kicker}</span>
          <span
            className={cn(
              "block font-display text-24 leading-[1.3] font-bold tracking-[-0.01em]",
              legendClassName,
            )}
          >
            {question.label}
          </span>
        </legend>
        {question.options.map((option, index) => (
          <label
            key={option.id}
            className="flex min-h-15 cursor-pointer items-center gap-3.5 rounded-bubble border border-line-strong bg-field px-4 py-2.5 text-16 font-medium has-checked:border-2 has-checked:border-sand has-checked:font-bold"
          >
            <input
              type="radio"
              name={`${scope}-${question.id}`}
              checked={chosenOption === index}
              onChange={() => answer(scope, number, index)}
              className="m-0 size-5.5 shrink-0 accent-sand"
            />
            <span className="leading-[1.35]">{option.label}</span>
          </label>
        ))}
      </fieldset>
      <details open className="border-t border-line pt-2">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-15 font-bold">
          <Icon name="info-lg" size={18} />
          Por que perguntamos isso?
        </summary>
        <p className="m-0 mt-1 text-14 leading-[1.6] text-mist">{question.why}</p>
      </details>
    </>
  );
}
