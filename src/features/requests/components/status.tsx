import type { RequestStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS: Record<RequestStatus, [string, string]> = {
  open: ["Đang chờ báo giá", "bg-sign text-foreground"],
  matched: ["Thợ đang tới", "bg-primary text-white"],
  completed: ["Đã xong", "bg-duty text-white"],
  cancelled: ["Đã huỷ", "bg-mist text-muted"],
  expired: ["Hết hạn", "bg-mist text-muted"],
};

export const StatusBadge = ({ status }: { status: RequestStatus }) => (
  <span className={cn("inline-block rounded-sm px-2 py-0.5 text-sm font-bold whitespace-nowrap", STATUS[status][1])}>
    {STATUS[status][0]}
  </span>
);
