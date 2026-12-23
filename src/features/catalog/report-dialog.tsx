"use client";
import { Flag } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, Select, Textarea } from "@/components/ui/field";
import { useSendReport } from "@/features/admin/queries";
import { errorMessage } from "@/lib/api-client";
import { useSession } from "@/lib/session";

const REASONS = [
  "Thu cao hơn giá đã báo",
  "Không tới như đã hẹn",
  "Thái độ không đúng mực",
  "Thông tin sai sự thật",
  "Lý do khác",
];

export function ReportDialog({ providerId }: { providerId: string }) {
  const [open, setOpen] = useState(false);
  const user = useSession((s) => s.user);
  const router = useRouter();
  const pathname = usePathname();
  const send = useSendReport();
  if (user && (user.providerId === providerId || user.role === "admin")) return null;
  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="-ml-3"
        onClick={() => (user ? setOpen(true) : router.push(`/dang-nhap?next=${encodeURIComponent(pathname)}`))}
      >
        <Flag /> Báo cáo thợ này
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="Báo cáo thợ này" description="Quản trị viên sẽ xem xét. Thợ không biết ai đã báo cáo.">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              send.mutate(
                { providerId, reason: String(form.get("reason")), detail: String(form.get("detail")).trim() },
                {
                  onSuccess: () => {
                    toast.success("Đã gửi báo cáo");
                    setOpen(false);
                  },
                  onError: (err) => toast.error(errorMessage(err)),
                },
              );
            }}
          >
            <Field label="Lý do">
              {(a) => (
                <Select {...a} name="reason">
                  {REASONS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Chuyện gì đã xảy ra?">
              {(a) => <Textarea {...a} name="detail" required minLength={10} maxLength={1000} />}
            </Field>
            <Button type="submit" pending={send.isPending} className="w-full">
              Gửi báo cáo
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
