import { create } from "zustand";
import { SESSION_HINT_COOKIE } from "./config";
import type { Session, User } from "./types";

interface SessionState {
  status: "loading" | "guest" | "authed";
  accessToken: string | null; // chỉ nằm trong bộ nhớ
  user: User | null;
  signIn: (s: Session) => void;
  clear: () => void;
}

const writeHint = (on: boolean) => {
  document.cookie = `${SESSION_HINT_COOKIE}=${on ? 1 : ""}; path=/; samesite=lax; max-age=${on ? 60 * 60 * 24 * 30 : 0}`;
};

export const useSession = create<SessionState>((set) => ({
  status: "loading",
  accessToken: null,
  user: null,
  signIn: ({ accessToken, user }) => {
    writeHint(true);
    set({ status: "authed", accessToken, user });
  },
  clear: () => {
    writeHint(false);
    set({ status: "guest", accessToken: null, user: null });
  },
}));

export const homeFor = (user: User) =>
  user.role === "provider" ? "/tho/bang-dieu-khien" : user.role === "admin" ? "/admin/tho-cho-duyet" : "/";
