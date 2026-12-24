"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { ApiError, refreshSession } from "@/lib/api-client";
import { SESSION_HINT_COOKIE } from "@/lib/config";
import { useLocation } from "@/lib/location";
import { useSaved } from "@/lib/saved";
import { useSession } from "@/lib/session";
import { RealtimeBridge } from "./realtime";

export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            // Lỗi 4xx thử lại cũng vô ích.
            retry: (n, e) => n < 2 && !(e instanceof ApiError && e.status >= 400 && e.status < 500),
          },
        },
      }),
  );

  useEffect(() => {
    void useLocation.persist.rehydrate();
    void useSaved.persist.rehydrate();
    if (document.cookie.includes(`${SESSION_HINT_COOKIE}=1`)) void refreshSession();
    else useSession.setState({ status: "guest" });
  }, []);

  return (
    <QueryClientProvider client={client}>
      {children}
      <RealtimeBridge />
      <Toaster position="top-center" toastOptions={{ className: "!font-sans !text-base !text-foreground" }} />
    </QueryClientProvider>
  );
}
