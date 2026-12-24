"use client";
import { ArrowLeft, SendHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { type ChatMessage, useConversations, useMarkRead, useMessages, useSendMessage } from "@/features/chat/queries";
import { errorMessage } from "@/lib/api-client";
import { formatTime } from "@/lib/format";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Input } from "../ui/field";
import { ListSkeleton, LoadError } from "../ui/states";

const dayOf = (iso: string) =>
  new Date(iso).toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric" });

export function ChatThread({ id }: { id: string }) {
  const me = useSession((s) => s.user!.id);
  const { data: conversations } = useConversations();
  const messages = useMessages(id);
  const send = useSendMessage(id);
  const { mutate: markRead } = useMarkRead(id);
  const [text, setText] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  const conv = conversations?.find((c) => c.id === id);
  const list: ChatMessage[] = messages.data ?? [];
  const lastId = list.at(-1)?.id;
  const lastFromPeer = list.findLast((m) => m.senderId !== me)?.id;

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lastId]);

  // Đang mở khung chat và nhìn thấy trang thì coi như đã đọc.
  useEffect(() => {
    if (!lastFromPeer) return;
    const read = () => document.visibilityState === "visible" && markRead();
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, [lastFromPeer, markRead]);

  const lastMine = list.findLast((m) => m.senderId === me);
  const seen = lastMine && conv?.peerReadAt && conv.peerReadAt >= lastMine.createdAt;

  return (
    <section
      aria-label={`Trò chuyện với ${conv?.peerName ?? "thợ"}`}
      className="flex h-[calc(100dvh-4rem)] w-full flex-col"
    >
      <header className="flex items-center gap-2 border-b border-line px-3 py-2.5">
        <Link href="/tin-nhan" aria-label="Về danh sách tin nhắn" className="rounded-lg p-2.5 hover:bg-mist md:hidden">
          <ArrowLeft className="size-5" />
        </Link>
        <h2 className="truncate px-1 text-lg font-semibold">{conv?.peerName}</h2>
        {conv?.peerProviderId && (
          <Button asChild variant="ghost" size="sm" className="ml-auto">
            <Link href={`/tho/${conv.peerProviderId}`}>Xem hồ sơ</Link>
          </Button>
        )}
      </header>
      <div ref={scroller} className="flex-1 overflow-y-auto px-4 py-4">
        {messages.isError ? (
          <LoadError error={messages.error} retry={() => void messages.refetch()} />
        ) : messages.isPending ? (
          <ListSkeleton className="h-12" />
        ) : list.length === 0 ? (
          <p className="py-8 text-center text-muted">Tả việc cần làm và địa chỉ để thợ báo giá cho bạn.</p>
        ) : (
          <ol aria-live="polite" className="space-y-1.5">
            {list.map((m, i) => {
              const mine = m.senderId === me;
              const newDay = i === 0 || dayOf(list[i - 1].createdAt) !== dayOf(m.createdAt);
              return (
                <li key={m.id}>
                  {newDay && <p className="py-3 text-center text-sm text-muted">{dayOf(m.createdAt)}</p>}
                  <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
                    <p
                      className={cn(
                        "max-w-[80%] rounded-2xl px-4 py-2 wrap-anywhere whitespace-pre-line",
                        mine ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm bg-mist",
                        m.pending && "opacity-60",
                      )}
                    >
                      <span className="sr-only">{mine ? "Bạn: " : `${conv?.peerName}: `}</span>
                      {m.body}
                    </p>
                    {(m.id === lastMine?.id || i === list.length - 1 || list[i + 1].senderId !== m.senderId) && (
                      <p className="px-1 text-xs text-muted">
                        {m.pending ? "Đang gửi" : formatTime(m.createdAt)}
                        {m.id === lastMine?.id && seen && ", đã xem"}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <form
        className="flex gap-2 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        onSubmit={(e) => {
          e.preventDefault();
          const body = text.trim();
          if (!body) return;
          setText("");
          send.mutate(body, {
            onError: (err) => {
              toast.error(errorMessage(err));
              setText((cur) => cur || body); // trả lại nội dung để gửi lại
            },
          });
        }}
      >
        <Input
          aria-label="Tin nhắn"
          placeholder="Nhập tin nhắn"
          autoComplete="off"
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button
          type="submit"
          size="icon"
          className="size-12"
          aria-label="Gửi"
          disabled={!text.trim() || !messages.data}
        >
          <SendHorizontal />
        </Button>
      </form>
    </section>
  );
}
