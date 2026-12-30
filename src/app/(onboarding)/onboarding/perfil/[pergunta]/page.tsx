import { notFound } from "next/navigation";

import { QuestionStep } from "@/features/perfil-investidor/components/question-step";

/** Teto do endereço: acima disso nem consulta a API. */
const MAX_QUESTION_NUMBER = 50;

/** O questionário atual da API tem 6 perguntas; outro número abre sob demanda (e dá 404 se não existir). */
export function generateStaticParams() {
  return Array.from({ length: 6 }, (_, i) => ({ pergunta: String(i + 1) }));
}

/** Onboarding 3 · uma pergunta do perfil de investidor. Obrigatório: não há "responder depois". */
export default async function PerguntaPerfilPage({
  params,
}: {
  params: Promise<{ pergunta: string }>;
}) {
  const number = Number((await params).pergunta);
  if (!Number.isInteger(number) || number < 1 || number > MAX_QUESTION_NUMBER) notFound();
  return <QuestionStep number={number} />;
}
