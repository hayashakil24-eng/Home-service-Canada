"use client"

import { CalendarDaysIcon, CheckIcon, InboxIcon, MapPinIcon, PhoneIcon, XIcon } from "lucide-react"

import { StatusBadge, UrgentBadge, VerificationBadge } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { useAuth } from "@/lib/auth-store"
import { type Booking, cad, earningsSummary, formatHour, NEXT_STATUS, STATUS_LABEL } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"
import { changeJobStatus } from "@/lib/job-actions"

import { PageSkeleton, useMe } from "./provider-gate"

export function JobOffers() {
  const { me } = useMe()
  const bookings = useHS((s) => s.bookings)
  const fee = useHS((s) => s.settings.platformFee)
  if (!me) return <PageSkeleton label="Loading your jobs" />

  const jobs = bookings.filter((b) => b.providerId === me.id)
  const offers = jobs.filter((j) => j.status === "offered")
  const active = jobs.filter((j) => NEXT_STATUS[j.status])
  const done = jobs.filter((j) => j.status === "completed").slice(0, 5)
  const money = earningsSummary(me.id, bookings, me.payouts, fee)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Welcome back, ${me.name.split(" ")[0]}`}
        description="New job offers and the jobs you're working on."
        meta={<VerificationBadge value={me.verification} />}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="New offers" value={String(offers.length)} />
        <Stat label="Active jobs" value={String(active.length)} />
        <Stat label="Ready to pay out" value={cad(money.available)} />
      </div>

      <section aria-labelledby="offers-title">
        <h2 id="offers-title" className="mb-3 text-lg font-semibold">New offers</h2>
        {offers.length ? (
          <ul className="grid gap-3 lg:grid-cols-2">
            {offers.map((j) => (
              <JobCard key={j.id} job={j}>
                <Button variant="outline" className="flex-1 sm:flex-none" onClick={() => changeJobStatus(j.id, "declined")}>
                  <XIcon data-icon="inline-start" /> Decline
                </Button>
                <Button className="flex-1 sm:flex-none" onClick={() => changeJobStatus(j.id, "accepted")}>
                  <CheckIcon data-icon="inline-start" /> Accept
                </Button>
              </JobCard>
            ))}
          </ul>
        ) : (
          <EmptyState icon={InboxIcon} title="No new offers" description="When a customer pays a deposit to book you, the offer shows up here." className="rounded-xl border border-dashed py-10" />
        )}
      </section>

      <section aria-labelledby="active-title">
        <h2 id="active-title" className="mb-3 text-lg font-semibold">Active jobs</h2>
        {active.length ? (
          <ul className="grid gap-3 lg:grid-cols-2">
            {active.map((j) => {
              const next = NEXT_STATUS[j.status]!
              return (
                <JobCard key={j.id} job={j} showContact>
                  <Button className="w-full sm:w-auto" onClick={() => changeJobStatus(j.id, next)}>
                    Mark as {STATUS_LABEL[next].toLowerCase()}
                  </Button>
                </JobCard>
              )
            })}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">No active jobs. Accept an offer to get started.</p>
        )}
      </section>

      {done.length > 0 && (
        <section aria-labelledby="done-title">
          <h2 id="done-title" className="mb-3 text-lg font-semibold">Recently completed</h2>
          <ul className="divide-y rounded-xl border bg-card">
            {done.map((j) => (
              <li key={j.id} className="flex items-center justify-between gap-4 p-4 text-sm">
                <span>
                  <span className="font-medium">{j.customerName}</span>
                  <span className="text-muted-foreground"> · {longDate(j.date)}</span>
                </span>
                <span className="font-medium tabular-nums">{cad(j.total)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

/** One job: customer, when, where, price. Contact shows only after the pro accepts. */
function JobCard({ job, showContact, children }: { job: Booking; showContact?: boolean; children: React.ReactNode }) {
  const phone = useAuth((s) => s.users.find((u) => u.id === job.customerId)?.phone)
  return (
    <li className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">{job.customerName}</p>
          <p className="text-xs text-muted-foreground">Booking #{job.id}</p>
        </div>
        <div className="flex flex-wrap justify-end gap-1.5">
          {job.urgent && <UrgentBadge />}
          <StatusBadge status={job.status} />
        </div>
      </div>
      <dl className="grid gap-2 text-sm">
        <div className="flex items-center gap-2">
          <CalendarDaysIcon className="size-4 text-muted-foreground" aria-hidden />
          <dt className="sr-only">When</dt>
          <dd>{longDate(job.date)}, {formatHour(job.hour)}</dd>
        </div>
        <div className="flex items-center gap-2">
          <MapPinIcon className="size-4 text-muted-foreground" aria-hidden />
          <dt className="sr-only">Postal code</dt>
          <dd>{job.postal || "Postal code not given"}</dd>
        </div>
        {showContact && phone && (
          <div className="flex items-center gap-2">
            <PhoneIcon className="size-4 text-muted-foreground" aria-hidden />
            <dt className="sr-only">Customer phone</dt>
            <dd><a href={`tel:${phone}`} className="font-medium text-primary hover:underline">{phone}</a></dd>
          </div>
        )}
      </dl>
      <div className="flex items-center justify-between gap-3 border-t pt-4">
        <p className="text-sm">
          <span className="font-semibold tabular-nums">{cad(job.total)}</span>
          {job.paid && <span className="text-muted-foreground"> · {cad(job.deposit ?? 0)} deposit paid</span>}
        </p>
      </div>
      <div className="flex gap-2 sm:justify-end">{children}</div>
    </li>
  )
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-3xl font-bold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

const longDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" })
