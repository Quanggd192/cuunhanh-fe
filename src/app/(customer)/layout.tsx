import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RoleGate } from "@/components/role-gate";

export const metadata: Metadata = { robots: { index: false } };

/** Thợ cũng có lúc cần gọi thợ khác nên dùng được khu vực này. */
export default function CustomerLayout({ children }: { children: ReactNode }) {
  return <RoleGate roles={["customer", "provider"]}>{children}</RoleGate>;
}
