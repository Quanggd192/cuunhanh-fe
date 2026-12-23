import type { Metadata } from "next";
import { ListingView } from "@/features/catalog/listing-view";
import { api } from "@/lib/api-client";
import { ssr } from "@/lib/server-api";

type Props = { params: Promise<{ id: string }> };
const load = (id: string) => ssr(() => api.get("/listings/{id}", { path: { id } }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = await load((await params).id);
  return l ? { title: `${l.title}, ${l.area}`, description: l.description } : { title: "Dịch vụ" };
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params;
  return <ListingView id={id} listing={await load(id)} />;
}
