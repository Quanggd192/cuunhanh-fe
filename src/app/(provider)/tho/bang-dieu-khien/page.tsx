import type { Metadata } from "next";
import { Dashboard } from "@/features/provider/dashboard";

export const metadata: Metadata = { title: "Bảng điều khiển" };
export default function Page() {
  return <Dashboard />;
}
