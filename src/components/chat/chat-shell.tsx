"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { useConversations } from "@/features/chat/queries";
import { formatRelative } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Empty, ListSkeleton, LoadError } from "../ui/states";

export function ChatShell({ children }: { children: ReactNode }) {
  const { id } = useParams<{ id?: string }>();
  const { data, isError, error, refetch } = useConversations();
  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 bg-white md:h-[calc(100dvh-4rem)] md:flex-none md:grid-cols-[21rem_1fr] md:border-x md:border-line">
      <div className={cn("min-h-0 overflow-y-auto md:block md:border-r md:border-line", id && "hidden")}>
        <h1 className="display px-4 pt-6 pb-3 text-2xl text-primary">Tin nhắn</h1>
        {isError ? (
          <div className="p-4">
            <LoadError error={error} retry={() => void refetch()} />
          </div>
        ) : !data ? (
          <div className="p-4">
            <ListSkeleton className="h-16" />
          </div>
        ) : data.length === 0 ? (
          <div className="p-4">
            <Empty
              title="Chưa có cuộc trò chuyện nào"
              action={
                <Button asChild>
                  <Link href="/tim-kiem">Tìm thợ</Link>
                </Button>
              }
            >
              Mở hồ sơ một thợ rồi bấm nhắn tin để bắt đầu.
            </Empty>
          </div>
        ) : (
          <ul className="border-y border-line">
            {data.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/tin-nhan/${c.id}`}
                  aria-current={c.id === id ? "page" : undefined}
                  className="block border-b border-line px-4 py-3 last:border-0 hover:bg-mist aria-[current]:bg-mist"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className={cn("truncate", c.unread ? "font-bold" : "font-semibold")}>{c.peerName}</span>
                    <span className="shrink-0 text-sm text-muted">{formatRelative(c.updatedAt)}</span>
                  </span>
                  <span className="flex items-center justify-between gap-3">
                    <span className={cn("truncate", c.unread ? "font-semibold" : "text-muted")}>
                      {c.lastMessage ?? "Chưa có tin nhắn"}
                    </span>
                    {c.unread > 0 && (
                      <span className="rounded-full bg-urgent px-2 text-sm font-bold text-white">
                        {c.unread}
                        <span className="sr-only"> tin chưa đọc</span>
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={cn("min-h-0 min-w-0 md:flex", id ? "flex" : "hidden")}>{children}</div>
    </div>
  );
}
