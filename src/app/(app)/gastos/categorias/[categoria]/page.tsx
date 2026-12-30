import { CategoryScreen } from "@/features/gastos/components/category-screen";

/** Uma categoria no mês (o id vem da API, então a página é montada a cada pedido). */
export default async function CategoryPage({
  params,
}: PageProps<"/gastos/categorias/[categoria]">) {
  const { categoria } = await params;
  return <CategoryScreen categoryId={categoria} />;
}
