import { EMPTY_VALUE } from "@/lib/format";

import { withFirstName } from "./greeting";

it("saudação com o primeiro nome; sem nome no perfil, só a saudação", () => {
  expect(withFirstName("Oi", "Marina")).toBe("Oi, Marina");
  expect(withFirstName("Boa tarde", EMPTY_VALUE)).toBe("Boa tarde");
  expect(withFirstName("Olá", "")).toBe("Olá");
});
