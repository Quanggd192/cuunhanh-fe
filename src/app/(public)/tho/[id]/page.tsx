import type { Metadata } from "next";
import { ProviderView } from "@/features/catalog/provider-view";
import { api } from "@/lib/api-client";
import { ssr } from "@/lib/server-api";

type Props = { params: Promise<{ id: string }> };
const load = (id: string) => ssr(() => api.get("/providers/{id}", { path: { id } }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).id);
  return p ? { title: `${p.name}, ${p.area}`, description: p.bio } : { title: "Hồ sơ thợ" };
}

export default async function ProviderPage({ params }: Props) {
  const { id } = await params;
  const [provider, reviews, listings] = await Promise.all([
    load(id),
    ssr(() => api.get("/providers/{id}/reviews", { path: { id } })),
    ssr(() => api.get("/listings", { query: { providerId: id } })),
  ]);
  return <ProviderView id={id} provider={provider} reviews={reviews} listings={listings} />;
}
