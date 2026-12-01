import type { Metadata } from "next"

import { ProviderDashboard } from "./provider-dashboard"

export const metadata: Metadata = { title: "Provider dashboard" }

export default function Page() {
  return <ProviderDashboard />
}
