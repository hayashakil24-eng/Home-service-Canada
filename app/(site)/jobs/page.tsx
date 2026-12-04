import type { Metadata } from "next"

import { JobsList } from "@/components/account/jobs-list"

export const metadata: Metadata = { title: "My jobs" }

export default function JobsPage() {
  return <JobsList />
}
