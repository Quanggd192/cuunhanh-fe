"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client";
import { useSession } from "@/lib/session";
import type { Conversation, Message } from "@/lib/types";

export const chatKeys = {
  list: ["me", "conversations"] as const,
  messages: (id: string) => ["me", "conversations", id, "messages"] as const,
};

export function useConversations() {
  const authed = useSession((s) => s.status === "authed" && s.user?.role !== "admin");
  return useQuery({ queryKey: chatKeys.list, queryFn: () => api.get("/conversations"), enabled: authed });
}

export const useMessages = (id: string) =>
  useQuery({
    queryKey: chatKeys.messages(id),
    queryFn: () => api.get("/conversations/{id}/messages", { path: { id } }),
  });

export function useStartChat() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (providerId: string) => api.post("/conversations", { body: { providerId } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: chatKeys.list, exact: true }),
  });
}

export type ChatMessage = Message & { pending?: boolean };

/** Thêm tin vào danh sách, bỏ qua nếu đã có (sự kiện realtime và phản hồi API có thể cùng tới). */
export const appendMessage = (list: ChatMessage[] | undefined, m: Message, replaces?: string) =>
  list &&
  [...list.filter((x) => x.id !== m.id && x.id !== replaces), m].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export function useSendMessage(id: string) {
  const qc = useQueryClient();
  const key = chatKeys.messages(id);
  return useMutation({
    mutationFn: (body: string) => api.post("/conversations/{id}/messages", { path: { id }, body: { body } }),
    onMutate: async (body) => {
      await qc.cancelQueries({ queryKey: key });
      const tempId = `temp-${crypto.randomUUID()}`;
      const temp: ChatMessage = {
        id: tempId,
        conversationId: id,
        senderId: useSession.getState().user!.id,
        body,
        createdAt: new Date().toISOString(),
        pending: true,
      };
      qc.setQueryData<ChatMessage[]>(key, (old) => [...(old ?? []), temp]);
      return { tempId };
    },
    onSuccess: (m, _body, ctx) => {
      qc.setQueryData<ChatMessage[]>(key, (old) => appendMessage(old, m, ctx.tempId));
      qc.setQueryData<Conversation[]>(chatKeys.list, (old) =>
        old?.map((c) => (c.id === id ? { ...c, lastMessage: m.body, updatedAt: m.createdAt } : c)),
      );
    },
    onError: (_e, _body, ctx) => qc.setQueryData<ChatMessage[]>(key, (old) => old?.filter((m) => m.id !== ctx?.tempId)),
  });
}

export function useMarkRead(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post("/conversations/{id}/read", { path: { id } }),
    onSuccess: () =>
      qc.setQueryData<Conversation[]>(chatKeys.list, (old) => old?.map((c) => (c.id === id ? { ...c, unread: 0 } : c))),
  });
}
