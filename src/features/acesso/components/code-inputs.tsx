"use client";

import {
  useImperativeHandle,
  useRef,
  type ClipboardEvent,
  type KeyboardEvent,
  type Ref,
} from "react";

import { onlyDigits } from "@/lib/cpf";
import { cn } from "@/lib/utils";

import type { CodeStatus } from "../use-code-verification";

export type CodeInputsHandle = { focus: (index: number) => void };

/** As caixas do código, uma por dígito: digitar avança, apagar volta e colar preenche todas. */
export function CodeInputs({
  ref,
  digits,
  status,
  onChange,
}: {
  ref: Ref<CodeInputsHandle>;
  digits: readonly string[];
  status: CodeStatus;
  onChange: (digits: readonly string[]) => void;
}) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const firstEmpty = digits.indexOf("");
  const focus = (index: number) => inputs.current[index]?.focus();
  useImperativeHandle(ref, () => ({ focus: (index) => inputs.current[index]?.focus() }), []);

  function changeDigit(index: number, text: string) {
    const digit = onlyDigits(text).slice(-1);
    onChange(digits.map((current, i) => (i === index ? digit : current)));
    if (digit) focus(index + 1);
  }

  function handleKeyDown(index: number, event: KeyboardEvent) {
    if (event.key === "Backspace" && !digits[index]) focus(index - 1);
  }

  function handlePaste(event: ClipboardEvent) {
    const pasted = onlyDigits(event.clipboardData.getData("text")).slice(0, digits.length);
    if (!pasted) return;
    event.preventDefault();
    onChange(digits.map((_, index) => pasted.charAt(index)));
    focus(Math.min(pasted.length, digits.length - 1));
  }

  return (
    <fieldset className="m-0 border-none p-0">
      <legend className="sr-only">Código de {digits.length} dígitos</legend>
      <div className="grid grid-cols-6 gap-2 md:gap-3">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputs.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={1}
            aria-label={`Dígito ${index + 1} de ${digits.length}`}
            value={digit}
            disabled={status === "expired"}
            aria-invalid={status === "invalid" || undefined}
            onChange={(event) => changeDigit(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            className={cn(
              "h-[3.6875rem] w-full min-w-0 rounded-[0.875rem] bg-field p-0 text-center font-display text-26 font-bold md:h-[4.1875rem]",
              inputClass(status, index === firstEmpty),
            )}
          />
        ))}
      </div>
    </fieldset>
  );
}

function inputClass(status: CodeStatus, isNext: boolean): string {
  if (status === "expired") return "border-[1.5px] border-line text-caption";
  if (status === "invalid") return "border-[1.5px] border-urucum text-sand";
  if (isNext) return "border-2 border-tucano text-sand";
  return "border-[1.5px] border-line-strong text-sand";
}
