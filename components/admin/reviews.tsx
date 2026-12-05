"use client"

import { EyeIcon, EyeOffIcon, MessageSquareIcon } from "lucide-react"
import { useState } from "react"

import {
  AdminLoad,
  FilterChips,
  matches,
  SearchBox,
  shortDate,
} from "@/components/admin/admin-ui"
import { Stars } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import { useHS } from "@/lib/hs-store"

type Filter = "all" | "low" | "hidden"

/** Admin: every review. Hide spam or abuse; hidden reviews disappear from the pro's public page. */
export function Reviews() {
  const reviews = useHS((s) => s.reviews)
  const providers = useHS((s) => s.providers)
  const setHidden = useHS((s) => s.setReviewHidden)
  const [q, setQ] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const proName = (id: string) =>
    providers.find((p) => p.id === id)?.name ?? "Unknown pro"
  const test: Record<Filter, (r: (typeof reviews)[number]) => boolean> = {
    all: () => true,
    low: (r) => r.rating <= 3,
    hidden: (r) => !!r.hidden,
  }
  const searched = reviews.filter((r) =>
    matches(q, r.author, r.text, proName(r.providerId))
  )
  const rows = searched
    .filter(test[filter])
    .sort((a, b) => b.date.localeCompare(a.date))

  function toggle(id: string, hidden: boolean, author: string) {
    setHidden(id, hidden)
    toast.add({
      type: "success",
      title: hidden ? "Review hidden" : "Review visible again",
      description: hidden
        ? `${author}'s review no longer shows on the site.`
        : `${author}'s review is back on the site.`,
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Reviews"
        description="What customers say about pros. Hide reviews that are spam, rude or about the wrong job."
      />
      <AdminLoad label="Loading reviews">
        {() => (
          <>
            <div className="flex flex-col gap-3">
              <SearchBox value={q} onChange={setQ} label="Search reviews" />
              <FilterChips
                label="Filter reviews"
                value={filter}
                onChange={setFilter}
                options={[
                  { id: "all", label: "All", count: searched.length },
                  {
                    id: "low",
                    label: "3 stars or less",
                    count: searched.filter(test.low).length,
                  },
                  {
                    id: "hidden",
                    label: "Hidden",
                    count: searched.filter(test.hidden).length,
                  },
                ]}
              />
            </div>
            {rows.length === 0 ? (
              <EmptyState
                icon={MessageSquareIcon}
                title="No reviews match"
                description="Try another search or filter."
                className="rounded-xl border border-dashed py-12"
              />
            ) : (
              <ul className="flex flex-col gap-3">
                {rows.map((r) => (
                  <li
                    key={r.id}
                    className={`flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-start ${r.hidden ? "border-dashed bg-muted/40" : ""}`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <Stars rating={r.rating} />
                        <span className="text-sm font-medium">
                          {r.author}{" "}
                          <span className="font-normal text-muted-foreground">
                            about
                          </span>{" "}
                          {proName(r.providerId)}
                        </span>
                        {r.hidden && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground ring-1 ring-border">
                            Hidden
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-2 text-sm ${r.hidden ? "text-muted-foreground" : ""}`}
                      >
                        {r.text}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {r.city} · {shortDate(r.date)}
                      </p>
                    </div>
                    {r.hidden ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggle(r.id, false, r.author)}
                        aria-label={`Show ${r.author}'s review`}
                      >
                        <EyeIcon /> Show
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggle(r.id, true, r.author)}
                        aria-label={`Hide ${r.author}'s review`}
                      >
                        <EyeOffIcon /> Hide
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </AdminLoad>
    </div>
  )
}
