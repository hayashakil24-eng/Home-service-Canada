"use client"

import { CheckIcon, UserRoundSearchIcon, XIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import {
  AdminLoad,
  FilterChips,
  matches,
  SearchBox,
  TableCard,
} from "@/components/admin/admin-ui"
import { VerificationBadge } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import {
  cad,
  DOC_KINDS,
  type Provider,
  SERVICES,
  type Verification,
} from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"

type Filter = "all" | Verification

/** Admin: approve new pros. Only approved pros show up in search. */
export function Providers() {
  const providers = useHS((s) => s.providers)
  const setVerification = useHS((s) => s.setVerification)
  const [q, setQ] = useState("")
  const [filter, setFilter] = useState<Filter>("pending")
  const searched = providers.filter((p) =>
    matches(q, p.name, p.city, SERVICES.find((s) => s.id === p.serviceId)?.name)
  )
  const rows = searched.filter(
    (p) => filter === "all" || p.verification === filter
  )
  const count = (v: Verification) =>
    searched.filter((p) => p.verification === v).length

  function decide(p: Provider, v: Verification) {
    setVerification(p.id, v)
    toast.add({
      type: "success",
      title: v === "approved" ? `${p.name} approved` : `${p.name} rejected`,
      description:
        v === "approved"
          ? "They now show up in search."
          : "They're hidden from search.",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Providers"
        description="Check each new pro before customers can find them. Look at their documents first."
      />
      <AdminLoad label="Loading providers">
        {() => (
          <>
            <div className="flex flex-col gap-3">
              <SearchBox
                value={q}
                onChange={setQ}
                label="Search name, city or service"
              />
              <FilterChips
                label="Filter by status"
                value={filter}
                onChange={setFilter}
                options={[
                  {
                    id: "pending",
                    label: "Waiting for approval",
                    count: count("pending"),
                  },
                  {
                    id: "approved",
                    label: "Approved",
                    count: count("approved"),
                  },
                  {
                    id: "rejected",
                    label: "Rejected",
                    count: count("rejected"),
                  },
                  { id: "all", label: "All", count: searched.length },
                ]}
              />
            </div>
            {rows.length === 0 ? (
              <EmptyState
                icon={UserRoundSearchIcon}
                title={
                  filter === "pending" && !q
                    ? "No pros waiting"
                    : "No pros match"
                }
                description={
                  filter === "pending" && !q
                    ? "New sign-ups show up here for approval."
                    : "Try another search or filter."
                }
                className="rounded-xl border border-dashed py-12"
              />
            ) : (
              <TableCard>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="ps-4">Pro</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Documents</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pe-4 text-right">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((p) => {
                      const verified = (p.documents ?? []).filter(
                        (d) => d.status === "verified"
                      ).length
                      return (
                        <TableRow key={p.id}>
                          <TableCell className="ps-4">
                            <div className="font-medium">
                              {p.verification === "approved" && !p.suspended ? (
                                <Link
                                  href={`/providers/${p.id}`}
                                  className="hover:underline"
                                >
                                  {p.name}
                                </Link>
                              ) : (
                                p.name
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {p.city}
                              {p.suspended && " · Account suspended"}
                            </div>
                          </TableCell>
                          <TableCell>
                            {SERVICES.find((s) => s.id === p.serviceId)?.name}
                          </TableCell>
                          <TableCell className="tabular-nums">
                            {cad(p.hourlyRate)}/hr
                          </TableCell>
                          <TableCell className="text-sm">
                            {p.documents?.length ? (
                              <Link
                                href="/admin/documents"
                                className="text-muted-foreground hover:text-foreground hover:underline"
                              >
                                {verified} of {DOC_KINDS.length} checked
                              </Link>
                            ) : (
                              <span className="text-muted-foreground">
                                None uploaded
                              </span>
                            )}
                          </TableCell>
                          <TableCell>
                            <VerificationBadge value={p.verification} />
                          </TableCell>
                          <TableCell className="pe-4 text-right">
                            <div className="flex justify-end gap-2">
                              {p.verification !== "rejected" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => decide(p, "rejected")}
                                  aria-label={`Reject ${p.name}`}
                                >
                                  <XIcon /> Reject
                                </Button>
                              )}
                              {p.verification !== "approved" && (
                                <Button
                                  size="sm"
                                  onClick={() => decide(p, "approved")}
                                  aria-label={`Approve ${p.name}`}
                                >
                                  <CheckIcon /> Approve
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableCard>
            )}
          </>
        )}
      </AdminLoad>
    </div>
  )
}
