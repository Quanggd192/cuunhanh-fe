import type { Metadata } from "next";
import { MyListings } from "@/features/provider/my-listings";

export const metadata: Metadata = { title: "Tin dịch vụ" };
export default function Page() {
  return <MyListings />;
}
