import type { Metadata } from "next";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/ui/states";
import { SearchView } from "@/features/search/search-view";

export const metadata: Metadata = {
  title: "Tìm thợ quanh bạn",
  description: "Danh sách và bản đồ thợ gần bạn, lọc theo nghề, bán kính, đánh giá và tình trạng trực.",
};

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="page py-6">
          <ListSkeleton />
        </div>
      }
    >
      <SearchView />
    </Suspense>
  );
}
