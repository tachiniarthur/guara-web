/** Formatos de exportação do protótipo (o real gera PDF e CSV: ver `report-export.ts`). */
export const PROTOTYPE_EXPORT_FORMATS = [
  { id: "pdf", icon: "file", label: "PDF", detail: "O relatório como está na tela, com gráficos" },
  {
    id: "xlsx",
    icon: "grid",
    label: "Planilha Excel (.xlsx)",
    detail: "Resumo e todos os lançamentos do período",
  },
  {
    id: "csv",
    icon: "bar-chart",
    label: "CSV",
    detail: "Lançamentos em texto, para outras ferramentas",
  },
] as const;
