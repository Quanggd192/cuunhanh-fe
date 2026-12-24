import type { RequestStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS: Record<RequestStatus, [string, string]> = {
  open: ["Đang chờ báo giá", "bg-notice text-urgent-dark"],
  matched: ["Thợ đang tới", "bg-foreground text-white"],
  completed: ["Đã xong", "bg-duty text-white"],
  cancelled: ["Đã huỷ", "bg-mist text-muted"],
  expired: ["Hết hạn", "bg-mist text-muted"],
};

export const StatusBadge = ({ status }: { status: RequestStatus }) => (
  <span
    className={cn("inline-block rounded-full px-3 py-0.5 text-sm font-semibold whitespace-nowrap", STATUS[status][1])}
  >
    {STATUS[status][0]}
  </span>
);
