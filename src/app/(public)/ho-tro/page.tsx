import { ChevronDown, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { HOTLINE } from "@/lib/config";

export const metadata: Metadata = {
  title: "Hỗ trợ",
  description: "Cách đăng yêu cầu gấp, chọn báo giá, nhắn tin cho thợ và báo cáo khi có vấn đề.",
};

const FAQ = [
  [
    "Đăng yêu cầu gấp như thế nào?",
    "Bấm Cần gấp, chọn nghề, tả tình trạng và ghim vị trí. Thợ đang trực trong bán kính bạn chọn sẽ nhận được ngay. Yêu cầu nhận báo giá trong 30 phút.",
  ],
  ["Đăng yêu cầu có mất phí không?", "Không. Bạn chỉ trả tiền công cho thợ theo giá đã chốt."],
  [
    "Không có thợ nào báo giá thì sao?",
    "Đăng lại với bán kính rộng hơn, hoặc mở bản đồ tìm thợ rồi nhắn tin trực tiếp cho họ.",
  ],
  [
    "Thợ đòi cao hơn giá đã chốt?",
    "Bạn có quyền từ chối phần chênh. Mở hồ sơ của thợ và bấm Báo cáo thợ này, quản trị viên sẽ xem xét.",
  ],
  [
    "Tôi là thợ, làm sao để nhận việc?",
    "Đăng ký hồ sơ kèm giấy tờ. Khi được duyệt, bật trực ở Bảng điều khiển để thấy yêu cầu quanh mình. Mỗi lần mở liên hệ của khách trừ 10.000 ₫ trong ví.",
  ],
];

export default function SupportPage() {
  return (
    <div className="page py-12 lg:py-16">
      <h1 className="display text-4xl sm:text-5xl">Hỗ trợ</h1>
      <div className="mt-8 max-w-3xl space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className="group rounded-2xl border border-line bg-white">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 rounded-2xl px-5 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {q}
              <ChevronDown aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <p className="max-w-prose px-5 pb-5 text-muted">{a}</p>
          </details>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/yeu-cau/moi">Đăng yêu cầu gấp</Link>
        </Button>
        {HOTLINE && (
          <Button asChild size="lg" variant="outline">
            <a href={`tel:${HOTLINE.replace(/\s/g, "")}`}>
              <Phone /> {HOTLINE}
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
