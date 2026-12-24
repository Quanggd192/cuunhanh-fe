import { IS_MOCK, SOCKET_URL } from "./config";
import { useSession } from "./session";
import type { RealtimeEvent, RealtimeEvents } from "./types";

export type RealtimeHandlers = { [K in RealtimeEvent]: (payload: RealtimeEvents[K]) => void };

/** Mở kết nối realtime cho phiên hiện tại. Trả về hàm ngắt kết nối. */
export function connectRealtime(handlers: RealtimeHandlers, onReconnect: () => void) {
  let closed = false;
  let close = () => {};

  if (IS_MOCK) {
    void import("./mock/bus").then(({ subscribe }) => {
      if (closed) return;
      close = subscribe(({ event, to, payload }) => {
        const me = useSession.getState().user?.id;
        if (me && to.includes(me)) (handlers[event] as (p: unknown) => void)(payload);
      });
    });
  } else {
    void import("socket.io-client").then(({ io }) => {
      if (closed) return;
      const socket = io(SOCKET_URL, {
        withCredentials: true,
        // Dạng hàm để mỗi lần nối lại đều dùng access token mới nhất.
        auth: (cb) => cb({ token: useSession.getState().accessToken }),
      });
      for (const [event, fn] of Object.entries(handlers)) socket.on(event, fn);
      let first = true;
      socket.on("connect", () => {
        if (!first) onReconnect(); // có thể đã lỡ sự kiện khi rớt mạng
        first = false;
      });
      close = () => socket.disconnect();
    });
  }

  return () => {
    closed = true;
    close();
  };
}
