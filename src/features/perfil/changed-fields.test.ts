import { changedFields } from "./changed-fields";

it("fica só com o que mudou de verdade, sem depender da ordem das chaves", () => {
  const saved = { email: true, push: false, size: "padrao" };
  expect(changedFields({}, saved)).toEqual({});
  expect(changedFields({ size: "padrao", email: true }, saved)).toEqual({});
  expect(changedFields({ push: true, email: true }, saved)).toEqual({ push: true });
});
