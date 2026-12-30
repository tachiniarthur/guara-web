import { endAllSessions, endLocalSession } from "./supabase";

const signOut = vi.fn();
const signOutWithToken = vi.fn();
const getSession = vi.fn();
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ auth: { signOut, getSession, admin: { signOut: signOutWithToken } } }),
}));
vi.mock("./env", () => ({ env: { supabaseUrl: "http://supabase.test", supabaseKey: "chave" } }));

const SESSION = "sb-projeto-auth-token";

beforeEach(() => {
  signOut.mockReset().mockResolvedValue({ error: null });
  signOutWithToken.mockReset().mockResolvedValue({ error: null });
  getSession.mockReset().mockResolvedValue({ data: { session: { access_token: "token" } } });
  localStorage.clear();
  localStorage.setItem(SESSION, "{}");
  localStorage.setItem("guara-settings", "{}");
});

describe("sair da conta", () => {
  it("apaga a sessão do navegador mesmo quando o Supabase não responde", async () => {
    signOut.mockResolvedValue({ error: new Error("sem rede") });
    await endLocalSession();
    expect(localStorage.getItem(SESSION)).toBeNull();
    expect(localStorage.getItem("guara-settings")).toBe("{}");

    localStorage.setItem(SESSION, "{}");
    signOut.mockRejectedValue(new Error("travou"));
    await endLocalSession();
    expect(localStorage.getItem(SESSION)).toBeNull();
  });

  it("todos os aparelhos: os outros primeiro, depois este", async () => {
    await endAllSessions();
    expect(signOutWithToken).toHaveBeenCalledWith("token", "others");
    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it.each(["sem rede", "403 session_not_found"])(
    "todos os aparelhos: se os outros não saem (%s), falha e este continua",
    async (message) => {
      signOutWithToken.mockResolvedValue({ error: new Error(message) });
      await expect(endAllSessions()).rejects.toThrow(message);
      expect(signOut).not.toHaveBeenCalled();
      expect(localStorage.getItem(SESSION)).toBe("{}");
    },
  );

  it("todos os aparelhos sem sessão aqui: não diz que deu certo", async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    await expect(endAllSessions()).rejects.toThrow();
  });
});
