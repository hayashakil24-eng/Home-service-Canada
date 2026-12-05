"use client"

import { CreditCardIcon, DownloadIcon, ReceiptIcon, Trash2Icon } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import type { User } from "@/lib/auth"
import { type Transaction, useBilling } from "@/lib/billing-store"
import { BRAND_LABEL } from "@/lib/card"
import { cad } from "@/lib/hs-data"
import { downloadInvoice, invoiceNumber } from "@/lib/invoice"

import { AccountShell, ListSkeleton } from "./account-shell"

const KIND_LABEL: Record<Transaction["kind"], string> = {
  deposit: "Booking deposit",
  job_payment: "Job payment",
  auto_charge: "Auto-charge",
  refund: "Refund",
}

export function BillingPage() {
  return (
    <AccountShell title="Billing" description="Your payments, invoices and saved cards.">
      {(user) => <Billing user={user} />}
    </AccountShell>
  )
}

function Billing({ user }: { user: User }) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    void useBilling.persist.rehydrate()?.then(() => setLoaded(true))
  }, [])
  const allTx = useBilling((s) => s.transactions)
  const allCards = useBilling((s) => s.cards)
  const txs = allTx.filter((t) => t.userId === user.id)
  const cards = allCards.filter((c) => c.userId === user.id)

  if (!loaded) return <ListSkeleton rows={2} label="Loading billing" />

  return (
    <div className="grid gap-10">
      <section aria-labelledby="payments">
        <h2 id="payments" className="text-xl font-semibold">Payments</h2>
        {txs.length === 0 ? (
          <EmptyState
            icon={ReceiptIcon}
            title="No payments yet"
            description="When you book a pro, the deposit and invoice show up here."
            className="mt-4 rounded-3xl border border-dashed py-12"
          />
        ) : (
          <>
            {/* Phone: cards. Tablet and up: a table. */}
            <ul className="mt-4 grid gap-3 sm:hidden">
              {txs.map((t) => (
                <li key={t.id} className="rounded-3xl border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium">{t.description}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {formatDate(t.at)} · {t.cardLabel}
                      </p>
                    </div>
                    <p className="font-semibold tabular-nums">{t.kind === "refund" ? <span className="text-success">−{cad(t.amount)}</span> : cad(t.amount)}</p>
                  </div>
                  {t.kind !== "refund" && <InvoiceButton tx={t} user={user} className="mt-3 w-full" />}
                </li>
              ))}
            </ul>
            <div className="mt-4 hidden overflow-hidden rounded-3xl border bg-card sm:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="ps-5">Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Card</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="pe-5 text-right">Invoice</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {txs.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="ps-5 whitespace-nowrap">{formatDate(t.at)}</TableCell>
                      <TableCell>
                        <Link href={`/jobs/${t.bookingId}`} className="font-medium hover:underline">{t.description}</Link>
                        <span className="block text-xs text-muted-foreground">{KIND_LABEL[t.kind]} · {invoiceNumber(t)}</span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{t.cardLabel}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">{t.kind === "refund" ? <span className="text-success">−{cad(t.amount)}</span> : cad(t.amount)}</TableCell>
                      <TableCell className="pe-5 text-right">
                        {t.kind === "refund" ? <span className="text-xs text-muted-foreground">No invoice</span> : <InvoiceButton tx={t} user={user} />}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </section>

      <section aria-labelledby="cards">
        <h2 id="cards" className="text-xl font-semibold">Saved cards</h2>
        <p className="mt-1 text-sm text-muted-foreground">We only keep the card type and last 4 digits. Your default card is used for new bookings.</p>
        {cards.length === 0 ? (
          <EmptyState
            icon={CreditCardIcon}
            title="No saved cards"
            description="Tick “Save card for future payments” when you book, and it shows up here."
            className="mt-4 rounded-3xl border border-dashed py-12"
          />
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {cards.map((c, i) => (
              <li key={c.id} className="flex items-center gap-3 rounded-3xl border bg-card p-4 sm:gap-4">
                <span className="grid h-10 w-14 shrink-0 place-items-center rounded-lg bg-primary text-xs font-bold tracking-wide text-primary-foreground uppercase">
                  {c.brand === "mastercard" ? "MC" : BRAND_LABEL[c.brand].slice(0, 4)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-medium whitespace-nowrap">
                    •••• {c.last4}
                    {i === 0 && <Badge variant="secondary">Default</Badge>}
                  </p>
                  <p className="text-sm whitespace-nowrap text-muted-foreground">
                    Expires {String(c.expMonth).padStart(2, "0")}/{String(c.expYear).slice(-2)}
                  </p>
                </div>
                {i > 0 && (
                  <Button variant="ghost" size="sm" className="shrink-0 rounded-full px-2.5" onClick={() => useBilling.getState().makeDefault(c.id)}>
                    Make default
                  </Button>
                )}
                <RemoveCard id={c.id} label={`${BRAND_LABEL[c.brand]} •••• ${c.last4}`} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

function InvoiceButton({ tx, user, className }: { tx: Transaction; user: User; className?: string }) {
  const [busy, setBusy] = useState(false)
  return (
    <Button
      variant="outline"
      size="sm"
      className={className}
      disabled={busy}
      aria-label={`Download invoice ${invoiceNumber(tx)}`}
      onClick={async () => {
        setBusy(true)
        try {
          await downloadInvoice(tx, user)
        } finally {
          setBusy(false)
        }
      }}
    >
      {busy ? <Spinner data-icon="inline-start" /> : <DownloadIcon data-icon="inline-start" />}
      PDF
    </Button>
  )
}

function RemoveCard({ id, label }: { id: string; label: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-destructive" aria-label={`Remove ${label}`} />}>
        <Trash2Icon />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove {label}?</AlertDialogTitle>
          <AlertDialogDescription>You can add it again the next time you book a pro.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep card</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => useBilling.getState().removeCard(id)}>
            Remove
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })
