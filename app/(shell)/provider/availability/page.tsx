import type { Metadata } from "next"

import { Availability } from "@/components/provider/availability"

export const metadata: Metadata = { title: "Availability" }

export default function Page() {
  return <Availability />
}
