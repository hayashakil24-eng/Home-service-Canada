"use client"

import { CheckIcon, RotateCcwIcon, XIcon } from "lucide-react"

import {
  StatusBadge,
  UrgentBadge,
  VerificationBadge,
} from "@/components/hs/bits"
import { SkeletonRows } from "@/components/hs/skeleton-rows"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { DocReview } from "@/components/admin/doc-review"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { cad, DOC_KINDS, formatHour, SERVICES, toISODate } from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"

export function AdminPanel() {
  const loaded = useLoaded()
  const providers = useHS((s) => s.providers)
  const bookings = useHS((s) => s.bookings)
  const setVerification = useHS((s) => s.setVerification)
  const reset = useHS((s) => s.reset)

  const nameOf = (id: string) =>
    providers.find((p) => p.id === id)?.name ?? "Unknown"
  const pending = providers.filter((p) => p.verification === "pending")
  const today = toISODate(new Date())
  // Pending reviews first, so the admin's to-do list is on top.
  const ordered = [...providers].sort(
    (a, b) =>
      Number(b.verification === "pending") -
      Number(a.verification === "pending")
  )

  const docsToReview = providers.reduce(
    (n, p) => n + (p.documents ?? []).filter((d) => d.status === "pending").length,
    0
  )

  const stats = [
    { label: "Awaiting verification", value: pending.length },
    {
      label: "Verified providers",
      value: providers.filter((p) => p.verification === "approved").length,
    },
    { label: "Total bookings", value: bookings.length },
    {
      label: "Urgent today",
      value: bookings.filter((b) => b.urgent && b.date === today).length,
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Admin panel"
        description="Verify provider credentials and oversee every booking on the platform."
        actions={
          <Button variant="outline" onClick={reset}>
            <RotateCcwIcon /> Reset demo data
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            {loaded ? (
              <p className="mt-1 font-heading text-3xl font-bold">{s.value}</p>
            ) : (
              <Skeleton className="mt-2 h-8 w-12" />
            )}
          </div>
        ))}
      </div>

      <Tabs defaultValue="providers">
        <TabsList>
          <TabsTrigger value="providers">
            Providers{" "}
            {loaded && pending.length > 0 && `(${pending.length} to review)`}
          </TabsTrigger>
          <TabsTrigger value="documents">
            Documents{" "}
            {loaded && docsToReview > 0 && `(${docsToReview} to review)`}
          </TabsTrigger>
          <TabsTrigger value="bookings">Bookings</TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="mt-4">
          {loaded ? <DocReview /> : <div className="h-40 animate-pulse rounded-xl bg-muted" />}
        </TabsContent>

        <TabsContent value="providers" className="mt-4">
          <div className="overflow-hidden rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Provider</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!loaded ? (
                  <SkeletonRows cols={6} />
                ) : (
                  ordered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {p.city}
                        </div>
                      </TableCell>
                      <TableCell>
                        {SERVICES.find((s) => s.id === p.serviceId)?.name}
                      </TableCell>
                      <TableCell>{cad(p.hourlyRate)}/hr</TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {p.documents?.length
                          ? `${p.documents.filter((d) => d.status === "verified").length} of ${DOC_KINDS.length} verified`
                          : "None uploaded"}
                      </TableCell>
                      <TableCell>
                        <VerificationBadge value={p.verification} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          {p.verification !== "rejected" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setVerification(p.id, "rejected")}
                            >
                              <XIcon /> Reject
                            </Button>
                          )}
                          {p.verification !== "approved" && (
                            <Button
                              size="sm"
                              onClick={() => setVerification(p.id, "approved")}
                            >
                              <CheckIcon /> Approve
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="mt-4">
          <div className="overflow-hidden rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>When</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!loaded ? (
                  <SkeletonRows cols={6} />
                ) : bookings.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-muted-foreground"
                    >
                      No bookings yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  bookings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-xs">
                        #{b.id}
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{b.customerName}</div>
                        <div className="text-xs text-muted-foreground">
                          {b.postal}
                        </div>
                      </TableCell>
                      <TableCell>{nameOf(b.providerId)}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-2">
                          {b.date} · {formatHour(b.hour)}
                          {b.urgent && <UrgentBadge />}
                        </div>
                      </TableCell>
                      <TableCell>{cad(b.total)}</TableCell>
                      <TableCell>
                        <StatusBadge status={b.status} />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
