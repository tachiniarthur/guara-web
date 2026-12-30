import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { env } from "./env";

let client: SupabaseClient | null = null;

/** Onde o Supabase guarda a sessão no navegador (`sb-<projeto>-auth-token` e derivadas). */
const SESSION_KEY = /^sb-.+-auth-token/;

/**
 * Encerra a sessão deste navegador, mesmo sem rede. Com o token vencido e o Supabase fora do ar, o
 * `signOut` devolve o erro sem apagar nada: a tela diria "saiu" e a conta abriria de novo para a
 * próxima pessoa que usasse o aparelho.
 */
export async function endLocalSession(): Promise<void> {
  const { error } = await getSupabase()
    .auth.signOut({ scope: "local" })
    .catch((failure: unknown) => ({ error: failure }));
  if (!error) return;
  const keys = Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index));
  for (const key of keys) if (key !== null && SESSION_KEY.test(key)) localStorage.removeItem(key);
}

/** Encerra as sessões dos outros aparelhos e só então a deste. Falha sem sair de nenhum. */
export async function endAllSessions(): Promise<void> {
  const { auth } = getSupabase();
  const { data } = await auth.getSession();
  if (!data.session) throw new Error("sem sessão para encerrar as dos outros aparelhos");
  // Um passo por vez: com `global`, a falha apagaria a sessão daqui e deixaria as outras abertas.
  // Pelo `admin` (que aqui só usa o token da pessoa): o `auth.signOut` responde "certo" quando o
  // servidor recusa a sessão, e quem invadiu a conta poderia ter encerrado esta antes.
  const { error } = await auth.admin.signOut(data.session.access_token, "others");
  if (error) throw error;
  await endLocalSession();
}

/**
 * Cliente do Supabase, usado SÓ para o login (e-mail com código, Google). Todo dado passa pela
 * API. A sessão fica no navegador; só existe no cliente.
 */
export function getSupabase(): SupabaseClient {
  if (!env.supabaseUrl || !env.supabaseKey) {
    throw new Error("Supabase não configurado: defina NEXT_PUBLIC_SUPABASE_URL e a chave.");
  }
  client ??= createClient(env.supabaseUrl, env.supabaseKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "pkce",
    },
  });
  return client;
}
