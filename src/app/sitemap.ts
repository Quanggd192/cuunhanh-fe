import type { MetadataRoute } from "next";
import { api } from "@/lib/api-client";

export const revalidate = 3600;
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const categories = await api.get("/categories").catch(() => []);
  return [
    { url: site },
    { url: `${site}/tim-kiem` },
    { url: `${site}/ve-chung-toi` },
    { url: `${site}/ho-tro` },
    ...categories.map((c) => ({ url: `${site}/danh-muc/${c.slug}` })),
  ];
}
