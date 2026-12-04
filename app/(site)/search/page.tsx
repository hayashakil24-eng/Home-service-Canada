import type { Metadata } from "next"
import { Suspense } from "react"

import { SearchResults } from "@/components/site/search-results"

export const metadata: Metadata = { title: "Find a pro" }

export default function SearchPage() {
  return (
    <Suspense>
      <SearchResults />
    </Suspense>
  )
}
