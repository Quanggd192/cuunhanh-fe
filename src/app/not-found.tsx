import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="page py-16">
      <h1 className="sign-type text-3xl text-primary">Không có trang này</h1>
      <p className="mt-2 text-muted">Đường dẫn sai, hoặc nội dung đã bị gỡ.</p>
      <Button asChild className="mt-6">
        <Link href="/tim-kiem">Tìm thợ gần bạn</Link>
      </Button>
    </div>
  );
}
