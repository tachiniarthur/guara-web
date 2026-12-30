import { toAccountChanges, validateProfileData } from "./profile-data-input";

const saved = { name: "Marina", phone: "11987650001" };

describe("dados de Meu perfil", () => {
  it("manda só o que mudou, com o celular em E.164", () => {
    expect(toAccountChanges(saved, saved)).toEqual({});
    expect(toAccountChanges({ ...saved, name: " Marina D. " }, saved)).toEqual({
      displayName: "Marina D.",
    });
    expect(toAccountChanges({ ...saved, phone: "21987650001" }, saved)).toEqual({
      phone: "+5521987650001",
    });
  });

  it("cobra o nome sempre e o celular só quando ele mudou", () => {
    expect(validateProfileData({ name: " ", phone: "" }, { name: "", phone: "" })).toEqual({
      name: "Informe como quer ser chamado.",
      phone: null,
    });
    expect(validateProfileData({ ...saved, phone: "1198" }, saved).phone).toMatch(/Faltam números/);
    expect(validateProfileData({ ...saved, phone: "" }, saved).phone).toMatch(/Informe o celular/);
  });
});
