import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Về chúng tôi",
  description: "CứuNhanh kết nối người cần sửa gấp với thợ đang trực ở gần, giá rõ trước khi làm.",
};

const POINTS = [
  ["Thợ được duyệt hồ sơ", "Quản trị viên xem giấy tờ của từng thợ trước khi thợ nhận được việc đầu tiên."],
  ["Giá chốt trước", "Thợ gửi giá trọn gói và thời gian tới nơi. Bạn đồng ý thì thợ mới xuất phát."],
  ["Đánh giá từ khách thật", "Chỉ người đã hoàn tất một việc với thợ mới gửi được đánh giá."],
  ["Có người xử lý khi trục trặc", "Mỗi hồ sơ thợ đều có nút báo cáo. Thợ vi phạm sẽ bị tạm khoá."],
];

export default function AboutPage() {
  return (
    <div className="page py-12 lg:py-16">
      <h1 className="display max-w-[20ch] text-4xl sm:text-5xl">Hỏng lúc nào cũng có thợ ở gần</h1>
      <p className="mt-5 max-w-[60ch] text-lg text-muted">
        Xe xẹp lốp giữa đường, khoá kẹt lúc nửa đêm, nước tràn ra sàn. CứuNhanh giúp bạn tìm được thợ đang trực quanh
        mình mà không phải gọi từng số một.
      </p>
      <dl className="mt-10 grid gap-4 sm:grid-cols-2">
        {POINTS.map(([title, text]) => (
          <div key={title} className="rounded-2xl border border-line bg-white p-6">
            <dt className="text-lg font-semibold">{title}</dt>
            <dd className="mt-1.5 max-w-prose text-muted">{text}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/tim-kiem">Tìm thợ gần bạn</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/tho/ho-so">Đăng ký làm thợ</Link>
        </Button>
      </div>
    </div>
  );
}
