"use client";
import { LoadError } from "@/components/ui/states";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="page py-16">
      <LoadError error={new Error("Trang này gặp lỗi khi hiển thị.")} retry={reset} />
    </div>
  );
}
