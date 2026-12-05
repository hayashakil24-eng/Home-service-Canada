import type { Metadata } from "next"

import { Bookings } from "@/components/admin/bookings"

export const metadata: Metadata = { title: "Bookings" }

export default function Page() {
  return <Bookings />
}
