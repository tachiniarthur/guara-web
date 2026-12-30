import { Suspense } from "react";

import {
  RedoQuestionFromAddress,
  RedoQuestionScreen,
} from "@/features/perfil-investidor/components/redo-question-screen";

/** Refazer o perfil de investidor, uma pergunta por vez (`?pergunta=2`…, lida no navegador). */
export default function RefazerPerfilPage() {
  return (
    <Suspense fallback={<RedoQuestionScreen asked={1} />}>
      <RedoQuestionFromAddress />
    </Suspense>
  );
}
