import type { Metadata } from "next"
import { Suspense } from "react"

import { JobDetail } from "@/components/site/job-detail"

export const metadata: Metadata = { title: "Your booking" }

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense>
      <JobDetail id={(await params).id} />
    </Suspense>
  )
}
