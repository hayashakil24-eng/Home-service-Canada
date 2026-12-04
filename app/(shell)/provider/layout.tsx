import type { Metadata } from "next"

import { ProviderGate } from "@/components/provider/provider-gate"

export const metadata: Metadata = { title: "Provider dashboard" }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ProviderGate>{children}</ProviderGate>
}
