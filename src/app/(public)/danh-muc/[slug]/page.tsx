import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/features/catalog/category-view";
import { api } from "@/lib/api-client";
import { ssr } from "@/lib/server-api";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

const findCategory = async (slug: string) =>
  (await ssr(() => api.get("/categories")))?.find((c) => c.slug === slug) ?? notFound();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await findCategory((await params).slug);
  return { title: `${c.name} tận nơi gần bạn`, description: `${c.description} Xem giá tham khảo và chọn thợ gần bạn.` };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await findCategory(slug);
  const listings = await ssr(() => api.get("/listings", { query: { category: slug } }));
  return <CategoryView category={category} listings={listings} />;
}
