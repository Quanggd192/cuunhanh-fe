import type { RealtimeEvent, RealtimeEvents } from "../types";

/** Thay Socket.IO khi chưa có BE: phát sự kiện trong tab và sang các tab khác. */
export type Envelope = {
  [K in RealtimeEvent]: { event: K; to: string[]; payload: RealtimeEvents[K] };
}[RealtimeEvent];

const listeners = new Set<(e: Envelope) => void>();
const channel = typeof window !== "undefined" && "BroadcastChannel" in window ? new BroadcastChannel("cn-mock") : null;
const deliver = (e: Envelope) => listeners.forEach((fn) => fn(e));
if (channel) channel.onmessage = (m: MessageEvent<Envelope>) => deliver(m.data);

export function publish(e: Envelope) {
  channel?.postMessage(e);
  deliver(e);
}

export function subscribe(fn: (e: Envelope) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
