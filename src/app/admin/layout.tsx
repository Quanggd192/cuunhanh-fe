import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RoleGate } from "@/components/role-gate";

export const metadata: Metadata = { robots: { index: false } };
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate roles={["admin"]}>
      <div className="page py-8">{children}</div>
    </RoleGate>
  );
}
