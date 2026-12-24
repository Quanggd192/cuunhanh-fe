import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RoleGate } from "@/components/role-gate";
import { ProviderNav } from "@/features/provider/provider-nav";

export const metadata: Metadata = { robots: { index: false } };

/** Khách vào được /tho/ho-so để đăng ký; ProviderNav chặn các trang còn lại. */
export default function ProviderLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGate roles={["provider", "customer"]}>
      <div className="page py-6 md:py-8">
        <ProviderNav>{children}</ProviderNav>
      </div>
    </RoleGate>
  );
}
