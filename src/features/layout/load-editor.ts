/**
 * O editor de layout (dnd-kit e Motion, ~60 KB) fica fora do carregamento de Início e Gastos: baixa
 * quando a pessoa chega ao botão "Editar layout" ou abre a edição.
 */
export const importEditingGrid = () => import("./components/editing-grid");
export const importEditingBar = () => import("./components/editing-bar");

export function preloadLayoutEditor(): void {
  void importEditingGrid();
  void importEditingBar();
}
