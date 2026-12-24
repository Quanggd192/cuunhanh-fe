import type { Metadata } from "next";
import { ReportList } from "@/features/admin/report-list";

export const metadata: Metadata = { title: "Báo cáo vi phạm" };
export default function Page() {
  return <ReportList />;
}
