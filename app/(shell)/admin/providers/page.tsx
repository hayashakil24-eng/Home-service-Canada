import type { Metadata } from "next"

import { Providers } from "@/components/admin/providers"

export const metadata: Metadata = { title: "Providers" }

export default function Page() {
  return <Providers />
}
