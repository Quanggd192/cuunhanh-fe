import type { Metadata } from "next";
import { ProfileForm } from "@/features/provider/profile-form";

export const metadata: Metadata = { title: "Hồ sơ thợ" };
export default function Page() {
  return <ProfileForm />;
}
