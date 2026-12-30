import { OpenChat } from "@/components/chat/open-chat";
import { GuaraAvatar } from "@/components/ui/guara-avatar";
import { Icon } from "@/components/ui/icon";
import { guara } from "@/features/guara/identity";

import { SimulatorPanel } from "./simulator-panel";

/** Perguntas prontas para o Guará sobre a simulação. */
export function AskGuaraCard({ questions }: { questions: string[] }) {
  return (
    <SimulatorPanel>
      <div className="flex items-center gap-2.5">
        <GuaraAvatar size={28} variant="ring" />
        <h2 className="m-0 text-16 font-bold">Pergunte ao {guara.curto}</h2>
        <span className="text-13 text-caption">sobre esta simulação</span>
      </div>
      <div>
        {questions.map((question) => (
          <OpenChat
            key={question}
            question={question}
            className="flex w-full items-center justify-between gap-3 border-0 border-b border-line bg-transparent px-0 py-3 text-left text-15 font-semibold text-sand hover:text-tucano"
          >
            {question}
            <span className="text-caption">
              <Icon name="arrow-up-right" size={16} />
            </span>
          </OpenChat>
        ))}
      </div>
      <div className="mt-auto flex min-h-[3.625rem] items-center gap-2 rounded-full border border-line-strong bg-field p-1 pl-4">
        <span className="grow text-15 text-caption">Pergunte o que quiser…</span>
        <OpenChat
          fresh
          aria-label="Enviar pergunta"
          className="flex size-10 items-center justify-center rounded-full border-none bg-tucano text-canvas"
        >
          <Icon name="arrow-up" size={18} />
        </OpenChat>
      </div>
    </SimulatorPanel>
  );
}
