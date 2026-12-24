"use client";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { formatVnd } from "@/lib/format";
import { useSession } from "@/lib/session";
import { connectRealtime } from "@/lib/socket";
import type { Conversation, NearbyRequest, Offer, ServiceRequest } from "@/lib/types";
import { appendMessage, chatKeys, type ChatMessage } from "./chat/queries";
import { requestKeys } from "./requests/queries";

/** Nhận sự kiện từ BE và vá thẳng vào cache, không gọi lại toàn bộ API. */
export function RealtimeBridge() {
  const qc = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const path = useRef(pathname);
  useEffect(() => {
    path.current = pathname;
  }, [pathname]);
  const userId = useSession((s) => s.user?.id);

  useEffect(() => {
    if (!userId) return;
    const open = (href: string) => ({ label: "Xem", onClick: () => router.push(href) });

    return connectRealtime(
      {
        "offer.created": (offer) => {
          const key = requestKeys.offers(offer.requestId);
          const cached = qc.getQueryData<Offer[]>(key);
          if (cached && !cached.some((o) => o.id === offer.id)) {
            qc.setQueryData<Offer[]>(key, [...cached, offer]);
            qc.setQueryData<ServiceRequest>(
              requestKeys.one(offer.requestId),
              (r) => r && { ...r, offerCount: r.offerCount + 1 },
            );
          }
          void qc.invalidateQueries({ queryKey: requestKeys.mine, exact: true });
          const href = `/yeu-cau/${offer.requestId}`;
          if (path.current !== href) {
            toast(`${offer.provider.name} báo giá ${formatVnd(offer.price)}`, { action: open(href) });
          }
        },
        "message.created": (m) => {
          const mine = m.senderId === userId;
          const href = `/tin-nhan/${m.conversationId}`;
          const viewing = path.current === href;
          qc.setQueryData<ChatMessage[]>(chatKeys.messages(m.conversationId), (old) =>
            // Tin của chính mình có thể đang hiện ở dạng tạm: thay chỗ nó để không bị nhân đôi.
            appendMessage(old, m, mine ? old?.find((x) => x.pending && x.body === m.body)?.id : undefined),
          );
          const list = qc.getQueryData<Conversation[]>(chatKeys.list);
          const conv = list?.find((c) => c.id === m.conversationId);
          if (list && conv) {
            const next = {
              ...conv,
              lastMessage: m.body,
              updatedAt: m.createdAt,
              unread: mine || viewing ? conv.unread : conv.unread + 1,
            };
            qc.setQueryData<Conversation[]>(chatKeys.list, [next, ...list.filter((c) => c !== conv)]);
          } else void qc.invalidateQueries({ queryKey: chatKeys.list, exact: true });
          if (!mine && !viewing) toast(`${conv?.peerName ?? "Tin nhắn mới"}: ${m.body}`, { action: open(href) });
        },
        "conversation.read": ({ conversationId, readAt }) =>
          qc.setQueryData<Conversation[]>(chatKeys.list, (old) =>
            old?.map((c) => (c.id === conversationId ? { ...c, peerReadAt: readAt } : c)),
          ),
        "request.created": (r) => {
          qc.setQueryData<NearbyRequest[]>(requestKeys.nearby, (old) =>
            old && !old.some((x) => x.id === r.id) ? [r, ...old] : old,
          );
          if (path.current !== "/tho/yeu-cau-gan-day") {
            toast("Có yêu cầu mới gần bạn", { description: r.description, action: open("/tho/yeu-cau-gan-day") });
          }
        },
        "request.updated": ({ id, status }) => {
          qc.setQueryData<ServiceRequest>(requestKeys.one(id), (r) => r && { ...r, status });
          void qc.invalidateQueries({ queryKey: requestKeys.one(id) });
          // Báo giá của thợ có thể vừa được chọn hoặc bị từ chối nên lấy lại danh sách.
          void qc.invalidateQueries({ queryKey: requestKeys.nearby });
          const mine = qc.getQueryData<NearbyRequest[]>(requestKeys.nearby)?.find((r) => r.id === id)?.myOffer;
          if (status === "matched" && mine) {
            toast("Khách đã chọn thợ cho một yêu cầu bạn báo giá", { action: open("/tho/yeu-cau-gan-day") });
          }
        },
      },
      () => void qc.invalidateQueries({ queryKey: ["me"] }),
    );
  }, [userId, qc, router]);

  return null;
}
