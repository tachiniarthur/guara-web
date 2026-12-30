import { changedFields, editsAfterSaving } from "./changed-fields";

it("fica só com o que mudou de verdade, sem depender da ordem das chaves", () => {
  const saved = { email: true, push: false, size: "padrao" };
  expect(changedFields({}, saved)).toEqual({});
  expect(changedFields({ size: "padrao", email: true }, saved)).toEqual({});
  expect(changedFields({ push: true, email: true }, saved)).toEqual({ push: true });
});

it("mantém o que a pessoa mudou enquanto a gravação corria", () => {
  const sent: { name?: string; email?: boolean; push?: boolean } = { name: "Ana", email: true };
  expect(editsAfterSaving(sent, sent)).toEqual({});
  expect(editsAfterSaving({ name: "Ana Lima", email: true, push: true }, sent)).toEqual({
    name: "Ana Lima",
    push: true,
  });
});
