import type { Metadata } from "next"

import { SearchResults } from "./search-results"

export const metadata: Metadata = { title: "Find a pro" }

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ postal?: string; service?: string }>
}) {
  const { postal = "", service = "plumbing" } = await searchParams
  return <SearchResults postal={postal} service={service} />
}
