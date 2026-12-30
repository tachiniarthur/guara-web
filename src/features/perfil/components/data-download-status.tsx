import { getErrorMessage } from "@/lib/api";

/** Como terminou a cópia dos dados; nada enquanto ninguém pediu. */
export function DataDownloadStatus({ isDone, error }: { isDone: boolean; error: Error | null }) {
  if (error) {
    return (
      <p role="alert" className="m-0 text-13 text-urucum">
        {getErrorMessage(error, "Não deu para preparar o arquivo. Tente de novo.")}
      </p>
    );
  }
  if (!isDone) return null;
  return (
    <p role="status" className="m-0 text-13 text-mist">
      Arquivo baixado.
    </p>
  );
}
