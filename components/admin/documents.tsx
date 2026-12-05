"use client"

import { AdminLoad } from "@/components/admin/admin-ui"
import { DocReview } from "@/components/admin/doc-review"
import { PageHeader } from "@/kit/ui-patterns/page-header"

export function Documents() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Documents" description="ID, trade licence and insurance from pros. Waiting ones are on top." />
      <AdminLoad label="Loading documents">{() => <DocReview />}</AdminLoad>
    </div>
  )
}
