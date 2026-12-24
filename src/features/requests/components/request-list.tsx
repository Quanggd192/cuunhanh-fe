"use client";
import Link from "next/link";
import { CategoryArt } from "@/components/category-art";
import { Button } from "@/components/ui/button";
import { Empty, ListSkeleton, LoadError, PageTitle } from "@/components/ui/states";
import { useCategoryName } from "@/features/catalog/queries";
import { formatRelative } from "@/lib/format";
import { useMyRequests } from "../queries";
import { StatusBadge } from "./status";

export function RequestList() {
  const { data, isError, error, refetch } = useMyRequests();
  const nameOf = useCategoryName();
  const post = (
    <Button asChild variant="urgent">
      <Link href="/yeu-cau/moi">Đăng yêu cầu gấp</Link>
    </Button>
  );
  return (
    <div className="page py-8">
      <PageTitle action={data?.length ? post : undefined}>Yêu cầu của tôi</PageTitle>
      {isError ? (
        <LoadError error={error} retry={() => void refetch()} />
      ) : !data ? (
        <ListSkeleton />
      ) : data.length === 0 ? (
        <Empty title="Bạn chưa đăng yêu cầu nào" action={post}>
          Khi cần thợ gấp, đăng một lần là thợ quanh bạn sẽ báo giá.
        </Empty>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {data.map((r) => (
            <li key={r.id} className="relative flex gap-4 py-4 hover:bg-mist">
              <CategoryArt slug={r.category} className="size-14" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <b className="font-semibold">{nameOf(r.category)}</b>
                  <StatusBadge status={r.status} />
                  <span className="text-sm text-muted">{formatRelative(r.createdAt)}</span>
                </div>
                <Link
                  href={`/yeu-cau/${r.id}`}
                  className="mt-1 line-clamp-2 font-semibold after:absolute after:inset-0"
                >
                  {r.description}
                </Link>
                <p className="truncate text-sm text-muted">{r.address}</p>
                {r.status === "open" && r.offerCount > 0 && (
                  <p className="font-bold text-duty">{r.offerCount} báo giá</p>
                )}
              </div>
              {r.status === "completed" && !r.reviewed && (
                <Button asChild variant="outline" size="sm" className="relative self-center">
                  <Link href={`/danh-gia/${r.id}`}>Đánh giá</Link>
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
