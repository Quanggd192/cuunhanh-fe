import type { Metadata } from "next";
import { SavedView } from "@/features/catalog/saved-view";

export const metadata: Metadata = { title: "Dịch vụ đã lưu", robots: { index: false } };
export default function SavedPage() {
  return <SavedView />;
}
