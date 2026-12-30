"use client";

import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useProfileAnswers, type QuestionnaireScope } from "@/stores/profile-answers";

type QuestionContinueProps = {
  scope: QuestionnaireScope;
  number: number;
  href: string;
  className?: string;
  size?: "md" | "xl";
};

/** "Continuar" da pergunta: travado até escolher uma opção. */
export function QuestionContinue({
  scope,
  number,
  href,
  className,
  size = "xl",
}: QuestionContinueProps) {
  const isAnswered = useProfileAnswers((state) => state.answers[scope][number] !== undefined);
  if (!isAnswered) {
    return (
      <span
        aria-disabled="true"
        title="Escolha uma opção para continuar"
        className={cn(
          "flex cursor-not-allowed items-center justify-center rounded-full bg-shade px-4.5 text-15 font-bold text-caption",
          size === "xl" ? "h-13" : "h-11",
          className,
        )}
      >
        Continuar
      </span>
    );
  }
  return (
    <ButtonLink href={href} variant="light" size={size} className={className}>
      <span>Continuar</span>
    </ButtonLink>
  );
}
