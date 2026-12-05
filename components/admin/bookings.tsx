"use client"

import { CalendarXIcon, FlagIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import {
  AdminLoad,
  FilterChips,
  matches,
  SearchBox,
  shortDate,
  TableCard,
} from "@/components/admin/admin-ui"
import { StatusBadge, UrgentBadge } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import { cancelBooking } from "@/lib/admin-actions"
import { type Booking, cad, formatHour, isActiveJob } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"

type Filter = "all" | "active" | "completed" | "closed" | "disputed"
const FILTERS: { id: Filter; label: string; test: (b: Booking) => boolean }[] =
  [
    { id: "all", label: "All", test: () => true },
    { id: "active", label: "Active", test: (b) => isActiveJob(b.status) },
    {
      id: "completed",
      label: "Completed",
      test: (b) => b.status === "completed",
    },
    {
      id: "closed",
      label: "Declined or cancelled",
      test: (b) => b.status === "declined" || b.status === "cancelled",
    },
    { id: "disputed", label: "With a dispute", test: (b) => !!b.dispute },
  ]
const REASONS = [
  "The customer asked to cancel.",
  "The pro can't make it and no one else is free.",
  "We spotted a problem with this booking.",
]

/** Admin: every job on the platform. Newest first, with search, filters and cancel & refund. */
export function Bookings() {
  const bookings = useHS((s) => s.bookings)
  const providers = useHS((s) => s.providers)
  const [q, setQ] = useState("")
  const [filter, setFilter] = useState<Filter>("all")
  const [cancelling, setCancelling] = useState<Booking | null>(null)
  const proName = (id: string) =>
    providers.find((p) => p.id === id)?.name ?? "Unknown pro"
  const searched = bookings.filter((b) =>
    matches(q, b.id, b.customerName, b.postal, proName(b.providerId))
  )
  const rows = searched
    .filter(FILTERS.find((f) => f.id === filter)!.test)
    .sort((a, b) => `${b.date}${b.hour}`.localeCompare(`${a.date}${a.hour}`))

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Bookings"
        description="Every job on HomeHelp. Search by customer, pro, postal code or booking number."
      />
      <AdminLoad label="Loading bookings">
        {() => (
          <>
            <div className="flex flex-col gap-3">
              <SearchBox value={q} onChange={setQ} label="Search bookings" />
              <FilterChips
                label="Filter by status"
                value={filter}
                onChange={setFilter}
                options={FILTERS.map((f) => ({
                  id: f.id,
                  label: f.label,
                  count: searched.filter(f.test).length,
                }))}
              />
            </div>
            {rows.length === 0 ? (
              <EmptyState
                icon={CalendarXIcon}
                title="No bookings match"
                description="Try another search or filter."
                className="rounded-xl border border-dashed py-12"
              />
            ) : (
              <TableCard>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="ps-4">Booking</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Pro</TableHead>
                      <TableHead>When</TableHead>
                      <TableHead className="text-right">Deposit</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pe-4 text-right">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((b) => (
                      <TableRow key={b.id}>
                        <TableCell className="ps-4 font-mono text-xs">
                          #{b.id}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium">{b.customerName}</div>
                          <div className="text-xs text-muted-foreground">
                            {b.postal}
                          </div>
                        </TableCell>
                        <TableCell>{proName(b.providerId)}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-2 whitespace-nowrap">
                            {shortDate(b.date)}, {formatHour(b.hour)}{" "}
                            {b.urgent && <UrgentBadge />}
                          </div>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {cad(b.total)}
                          {b.refunded && (
                            <div className="text-xs text-muted-foreground">
                              Refunded
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <StatusBadge status={b.status} />
                            {b.dispute && (
                              <Link
                                href="/admin/disputes"
                                className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive hover:underline"
                              >
                                <FlagIcon className="size-3" aria-hidden />{" "}
                                {b.dispute.resolution
                                  ? "Dispute closed"
                                  : "Dispute"}
                              </Link>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="pe-4 text-right">
                          {isActiveJob(b.status) && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setCancelling(b)}
                              aria-label={`Cancel booking #${b.id}`}
                            >
                              Cancel
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableCard>
            )}
          </>
        )}
      </AdminLoad>
      <CancelDialog booking={cancelling} onClose={() => setCancelling(null)} />
    </div>
  )
}

function CancelDialog({
  booking,
  onClose,
}: {
  booking: Booking | null
  onClose: () => void
}) {
  const [reason, setReason] = useState("")
  const [refund, setRefund] = useState(true)
  const [error, setError] = useState("")
  const close = () => {
    setReason("")
    setRefund(true)
    setError("")
    onClose()
  }
  async function save() {
    if (!booking) return
    if (reason.trim().length < 5)
      return setError(
        "Write a short reason. The customer and the pro will see it."
      )
    await cancelBooking(booking.id, reason.trim(), refund)
    toast.add({
      type: "success",
      title: `Booking #${booking.id} cancelled`,
      description: refund
        ? `${cad(booking.total)} refunded to ${booking.customerName}.`
        : "No refund was sent.",
    })
    close()
  }
  return (
    <Dialog open={!!booking} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cancel booking #{booking?.id}?</DialogTitle>
          <DialogDescription>
            {booking?.customerName}&apos;s job on{" "}
            {booking && shortDate(booking.date)}. Both the customer and the pro
            get a notification. This can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <Button
              key={r}
              type="button"
              size="sm"
              variant={reason === r ? "default" : "outline"}
              className="h-auto py-1.5 whitespace-normal text-start"
              onClick={() => {
                setReason(r)
                setError("")
              }}
            >
              {r}
            </Button>
          ))}
        </div>
        <label htmlFor="cancel-reason" className="text-sm font-medium">
          Reason
        </label>
        <Textarea
          id="cancel-reason"
          rows={2}
          maxLength={200}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value)
            setError("")
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "cancel-error" : undefined}
        />
        {error && (
          <p id="cancel-error" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <label className="flex items-center gap-3 rounded-lg border p-3 text-sm">
          <Checkbox checked={refund} onCheckedChange={(v) => setRefund(!!v)} />
          <span>
            Refund the {booking && cad(booking.total)} deposit
            <span className="block text-xs text-muted-foreground">
              Goes back to the customer&apos;s card in 5 business days.
            </span>
          </span>
        </label>
        <DialogFooter>
          <Button variant="ghost" onClick={close}>
            Keep booking
          </Button>
          <Button variant="destructive" onClick={save}>
            {refund ? "Cancel and refund" : "Cancel booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
