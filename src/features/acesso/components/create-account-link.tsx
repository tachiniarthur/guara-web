import Link from "next/link";

/** "Ainda não tem conta? Criar conta", no fim das telas do "Entrar". */
export function CreateAccountLink() {
  return (
    <p className="m-0 text-center text-14 text-mist">
      Ainda não tem conta?{" "}
      <Link href="/boas-vindas/criar" className="font-bold text-sand underline">
        Criar conta
      </Link>
    </p>
  );
}
