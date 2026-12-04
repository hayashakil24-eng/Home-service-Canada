import type { Metadata } from "next"

import { ProfileRates } from "@/components/provider/profile-rates"

export const metadata: Metadata = { title: "Profile & rates" }

export default function Page() {
  return <ProfileRates />
}
