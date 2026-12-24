"use client";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Empty, ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { errorMessage } from "@/lib/api-client";
import { formatRelative } from "@/lib/format";
import type { Report } from "@/lib/types";
import { useReports, useResolveReport } from "./queries";

function Row({ report: r }: { report: Report }) {
  const resolve = useResolveReport();
  const act = (action: "dismiss" | "suspend", done: string) =>
    resolve
      .mutateAsync({ id: r.id, action })
      .then(() => toast.success(done))
      .catch((e) => toast.error(errorMessage(e)));
  return (
    <li className="grid gap-4 py-5 md:grid-cols-[1fr_auto]">
      <div>
        <h3 className="text-lg font-semibold">{r.reason}</h3>
        <p className="text-muted">
          {r.reporterName} báo cáo thợ <b className="text-foreground">{r.providerName}</b>,{" "}
          {formatRelative(r.createdAt).toLowerCase()}
        </p>
        <p className="mt-2 max-w-prose">{r.detail}</p>
      </div>
      {r.status === "open" ? (
        <div className="flex items-start gap-2">
          <ConfirmDialog
            title={`Tạm khoá ${r.providerName}?`}
            description="Thợ sẽ không còn hiện khi tìm kiếm và không nhận được việc mới."
            confirm="Tạm khoá thợ"
            danger
            onConfirm={() => act("suspend", `Đã tạm khoá ${r.providerName}`)}
            trigger={
              <Button variant="danger" aria-label={`Tạm khoá ${r.providerName}`}>
                Tạm khoá thợ
              </Button>
            }
          />
          <Button
            variant="outline"
            disabled={resolve.isPending}
            aria-label={`Bỏ qua báo cáo về ${r.providerName}`}
            onClick={() => void act("dismiss", "Đã bỏ qua báo cáo")}
          >
            Bỏ qua
          </Button>
        </div>
      ) : (
        <p className="font-semibold text-muted">{r.status === "suspended" ? "Đã tạm khoá thợ" : "Đã bỏ qua"}</p>
      )}
    </li>
  );
}

export function ReportList() {
  const { data, isError, error, refetch } = useReports();
  if (isError) return <LoadError error={error} retry={() => void refetch()} />;
  if (!data) return <ListSkeleton />;
  const open = data.filter((r) => r.status === "open");
  const closed = data.filter((r) => r.status !== "open");
  return (
    <>
      <PageTitle>Báo cáo vi phạm</PageTitle>
      <h2 className="text-xl font-semibold">Chưa xử lý ({open.length})</h2>
      {open.length ? (
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {open.map((r) => (
            <Row key={r.id} report={r} />
          ))}
        </ul>
      ) : (
        <div className="mt-3">
          <Empty title="Không còn báo cáo nào cần xử lý" />
        </div>
      )}
      {closed.length > 0 && (
        <>
          <h2 className="mt-10 text-xl font-semibold">Đã xử lý</h2>
          <ul className="mt-2 divide-y divide-line border-y border-line">
            {closed.map((r) => (
              <Row key={r.id} report={r} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
