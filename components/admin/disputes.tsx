"use client"

import { CheckCircle2Icon, FlagIcon } from "lucide-react"
import { useState } from "react"

import { AdminLoad, FilterChips, shortDate } from "@/components/admin/admin-ui"
import { StatusBadge } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import { resolveDispute } from "@/lib/admin-actions"
import { type Booking, cad, formatHour } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"

type Outcome = "refunded" | "no_action"
const NOTES: Record<Outcome, string[]> = {
  refunded: [
    "We're sorry about this. Your deposit is on its way back.",
    "The pro agreed the job wasn't done right.",
  ],
  no_action: [
    "We checked with the pro and the charge is correct.",
    "The job was finished as booked.",
  ],
}

/** Admin: customer reports, oldest open first. Resolve with a refund or no action, plus a note the customer sees. */
export function Disputes() {
  const bookings = useHS((s) => s.bookings)
  const providers = useHS((s) => s.providers)
  const [tab, setTab] = useState<"open" | "resolved">("open")
  const [resolving, setResolving] = useState<Booking | null>(null)
  const all = bookings.filter((b) => b.dispute)
  const open = all
    .filter((b) => !b.dispute!.resolution)
    .sort((a, b) => a.dispute!.at.localeCompare(b.dispute!.at))
  const done = all
    .filter((b) => b.dispute!.resolution)
    .sort((a, b) =>
      b.dispute!.resolution!.at.localeCompare(a.dispute!.resolution!.at)
    )
  const list = tab === "open" ? open : done
  const proName = (id: string) =>
    providers.find((p) => p.id === id)?.name ?? "Unknown pro"

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Disputes"
        description="Problems customers reported. Reply within 1 business day: that's what customers are promised."
      />
      <AdminLoad label="Loading disputes">
        {() => (
          <>
            <FilterChips
              label="Show"
              value={tab}
              onChange={setTab}
              options={[
                { id: "open", label: "Open", count: open.length },
                { id: "resolved", label: "Resolved", count: done.length },
              ]}
            />
            {list.length === 0 ? (
              <EmptyState
                icon={tab === "open" ? CheckCircle2Icon : FlagIcon}
                title={
                  tab === "open" ? "No open disputes" : "Nothing resolved yet"
                }
                description={
                  tab === "open"
                    ? "When a customer reports a problem, it shows up here."
                    : "Disputes you resolve are kept here."
                }
                className="rounded-xl border border-dashed py-12"
              />
            ) : (
              <ul className="flex flex-col gap-3">
                {list.map((b) => {
                  const d = b.dispute!
                  return (
                    <li key={b.id} className="rounded-xl border bg-card p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-medium text-destructive">
                              <FlagIcon className="size-3" aria-hidden />{" "}
                              {d.reason}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              Reported {shortDate(d.at)}
                            </span>
                          </div>
                          <p className="mt-2 font-medium">
                            {b.customerName}{" "}
                            <span className="font-normal text-muted-foreground">
                              about
                            </span>{" "}
                            {proName(b.providerId)}
                          </p>
                          <blockquote className="mt-2 border-s-2 ps-3 text-sm text-muted-foreground">
                            “{d.details}”
                          </blockquote>
                          <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            Booking #{b.id} · {shortDate(b.date)},{" "}
                            {formatHour(b.hour)} · {cad(b.total)} deposit{" "}
                            <StatusBadge status={b.status} />
                          </p>
                          {d.resolution && (
                            <p className="mt-3 rounded-lg bg-muted p-3 text-sm">
                              <b>
                                {d.resolution.outcome === "refunded"
                                  ? `Refunded ${cad(b.total)}`
                                  : "No action"}
                              </b>{" "}
                              · {shortDate(d.resolution.at)}
                              {d.resolution.note && (
                                <span className="block text-muted-foreground">
                                  {d.resolution.note}
                                </span>
                              )}
                            </p>
                          )}
                        </div>
                        {!d.resolution && (
                          <Button
                            onClick={() => setResolving(b)}
                            className="sm:self-center"
                          >
                            Resolve
                          </Button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </>
        )}
      </AdminLoad>
      <ResolveDialog booking={resolving} onClose={() => setResolving(null)} />
    </div>
  )
}

function ResolveDialog({
  booking,
  onClose,
}: {
  booking: Booking | null
  onClose: () => void
}) {
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const close = () => {
    setOutcome(null)
    setNote("")
    setError("")
    onClose()
  }
  async function save() {
    if (!booking) return
    if (!outcome) return setError("Choose what to do first.")
    if (note.trim().length < 5)
      return setError("Write a short note. The customer will read it.")
    await resolveDispute(booking.id, outcome, note.trim())
    toast.add({
      type: "success",
      title: "Dispute resolved",
      description: `${booking.customerName} has been told${outcome === "refunded" ? " and refunded" : ""}.`,
    })
    close()
  }
  return (
    <Dialog open={!!booking} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Resolve {booking?.customerName}&apos;s issue
          </DialogTitle>
          <DialogDescription>
            {booking?.dispute?.reason}. The customer gets a notification with
            your note.
          </DialogDescription>
        </DialogHeader>
        <fieldset className="grid gap-2 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium">
            What should happen?
          </legend>
          {(
            [
              [
                "refunded",
                `Refund ${booking ? cad(booking.total) : ""}`,
                "Send the deposit back to the customer's card.",
              ],
              [
                "no_action",
                "No action",
                "The charge stays. Explain why in the note.",
              ],
            ] as const
          ).map(([id, title, hint]) => (
            <label
              key={id}
              className="flex cursor-pointer gap-3 rounded-lg border p-3 has-checked:border-primary has-checked:bg-primary/5"
            >
              <input
                type="radio"
                name="outcome"
                value={id}
                checked={outcome === id}
                onChange={() => {
                  setOutcome(id)
                  setNote(NOTES[id][0])
                  setError("")
                }}
                className="mt-1 accent-primary"
              />
              <span>
                <span className="block text-sm font-medium">{title}</span>
                <span className="block text-xs text-muted-foreground">
                  {hint}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        {outcome && (
          <div className="flex flex-wrap gap-2">
            {NOTES[outcome].map((n) => (
              <Button
                key={n}
                type="button"
                size="sm"
                variant={note === n ? "default" : "outline"}
                onClick={() => setNote(n)}
                className="h-auto py-1.5 whitespace-normal text-start"
              >
                {n}
              </Button>
            ))}
          </div>
        )}
        <label htmlFor="resolve-note" className="text-sm font-medium">
          Note to the customer
        </label>
        <Textarea
          id="resolve-note"
          rows={3}
          maxLength={300}
          value={note}
          onChange={(e) => {
            setNote(e.target.value)
            setError("")
          }}
          aria-invalid={!!error}
          aria-describedby={error ? "resolve-error" : undefined}
        />
        {error && (
          <p id="resolve-error" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button onClick={save}>
            {outcome === "refunded" ? "Refund and resolve" : "Resolve"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
