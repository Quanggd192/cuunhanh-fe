import type { Metadata } from "next";
import { WalletView } from "@/features/provider/wallet-view";

export const metadata: Metadata = { title: "Ví" };
export default function Page() {
  return <WalletView />;
}
