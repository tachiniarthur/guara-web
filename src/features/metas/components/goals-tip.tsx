import { OpenChat } from "@/components/chat/open-chat";
import { buttonVariants } from "@/components/ui/button";
import { GuaraTip } from "@/components/ui/guara-tip";
import { Icon } from "@/components/ui/icon";

/** Dica do Guará sobre metas; o botão abre o chat com a pergunta escrita. */
export function GoalsTip({ children, question }: { children: string; question: string }) {
  return (
    <GuaraTip
      named
      action={
        <OpenChat
          question={question}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <Icon name="chat" size={18} />
          <span>Conversar com o Guará</span>
        </OpenChat>
      }
    >
      {children}
    </GuaraTip>
  );
}
