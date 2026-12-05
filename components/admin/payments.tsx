"use client"

import { ReceiptIcon } from "lucide-react"
import { useState } from "react"

import {
  AdminLoad,
  FilterChips,
  matches,
  SearchBox,
  shortDate,
  TableCard,
} from "@/components/admin/admin-ui"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Stat } from "@/components/provider/job-offers"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import {
  type Booking,
  cad,
  platformSummary,
  type Provider,
} from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"

type Kind = "payment" | "refund" | "payout"
type Row = {
  id: string
  kind: Kind
  date: string
  who: string
  detail: string
  amount: number
}
const KIND: Record<Kind, { label: string; className: string }> = {
  payment: {
    label: "Customer payment",
    className: "bg-primary/10 text-primary",
  },
  refund: {
    label: "Refund",
    className: "bg-warning/15 text-warning-foreground dark:text-warning",
  },
  payout: { label: "Payout to pro", className: "bg-success/10 text-success" },
}

/** One money list built from bookings (deposits + refunds) and pro payouts. Mock: Stripe gives this later. */
export function buildMoneyRows(
  bookings: Booking[],
  providers: Provider[]
): Row[] {
  const proName = (id: string) =>
    providers.find((p) => p.id === id)?.name ?? "Unknown pro"
  const rows: Row[] = []
  for (const b of bookings) {
    rows.push({
      id: `pay-${b.id}`,
      kind: "payment",
      date: b.createdAt ?? b.date,
      who: b.customerName,
      detail: `Deposit · #${b.id} · ${proName(b.providerId)}`,
      amount: b.total,
    })
    if (b.refunded)
      rows.push({
        id: `ref-${b.id}`,
        kind: "refund",
        date: b.refundedAt ?? b.dispute?.resolution?.at ?? b.date,
        who: b.customerName,
        detail: `#${b.id} · ${b.cancelReason ?? b.dispute?.reason ?? "Pro declined"}`,
        amount: -b.total,
      })
  }
  for (const p of providers)
    for (const po of p.payouts ?? [])
      rows.push({
        id: po.id,
        kind: "payout",
        date: po.at,
        who: p.name,
        detail: `To ${po.to}`,
        amount: -po.amount,
      })
  return rows.sort((a, b) => b.date.localeCompare(a.date))
}

export function Payments() {
  const bookings = useHS((s) => s.bookings)
  const providers = useHS((s) => s.providers)
  const fee = useHS((s) => s.settings.platformFee)
  const [q, setQ] = useState("")
  const [kind, setKind] = useState<Kind | "all">("all")

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Payments"
        description="Money in from customers, refunds back to them and payouts to pros."
      />
      <AdminLoad label="Loading payments">
        {() => {
          const all = buildMoneyRows(bookings, providers)
          const sum = (k: Kind) =>
            Math.abs(
              all.filter((r) => r.kind === k).reduce((n, r) => n + r.amount, 0)
            )
          const searched = all.filter((r) => matches(q, r.who, r.detail))
          const rows = searched.filter((r) => kind === "all" || r.kind === kind)
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat
                  label="Collected"
                  value={cad(sum("payment"))}
                  hint="Deposits paid by customers"
                />
                <Stat
                  label="Refunded"
                  value={cad(sum("refund"))}
                  hint="Sent back to customers"
                />
                <Stat
                  label="Paid out to pros"
                  value={cad(sum("payout"))}
                  hint="Sent to pros' bank or card"
                />
                <Stat
                  label="HomeHelp revenue"
                  value={cad(platformSummary(bookings, providers, fee).revenue)}
                  hint={`${Math.round(fee * 100)}% of completed jobs`}
                />
              </div>
              <div className="flex flex-col gap-3">
                <SearchBox
                  value={q}
                  onChange={setQ}
                  label="Search by name or booking"
                />
                <FilterChips
                  label="Filter by type"
                  value={kind}
                  onChange={setKind}
                  options={[
                    {
                      id: "all" as const,
                      label: "All",
                      count: searched.length,
                    },
                    ...(["payment", "refund", "payout"] as const).map((k) => ({
                      id: k,
                      label: KIND[k].label,
                      count: searched.filter((r) => r.kind === k).length,
                    })),
                  ]}
                />
              </div>
              {rows.length === 0 ? (
                <EmptyState
                  icon={ReceiptIcon}
                  title="No money moves match"
                  description="Try another search or filter."
                  className="rounded-xl border border-dashed py-12"
                />
              ) : (
                <TableCard>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="ps-4">Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Who</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead className="pe-4 text-right">
                          Amount
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rows.map((r) => (
                        <TableRow key={r.id}>
                          <TableCell className="ps-4 whitespace-nowrap">
                            {shortDate(r.date)}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${KIND[r.kind].className}`}
                            >
                              {KIND[r.kind].label}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium">{r.who}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {r.detail}
                          </TableCell>
                          <TableCell className="pe-4 text-right font-medium tabular-nums">
                            {r.amount < 0
                              ? `−${cad(-r.amount)}`
                              : `+${cad(r.amount)}`}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableCard>
              )}
            </>
          )
        }}
      </AdminLoad>
    </div>
  )
}

