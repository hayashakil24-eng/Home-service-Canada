"use client"

import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckCircle2Icon,
  ClockIcon,
  FileQuestionIcon,
  FlagIcon,
  ZapIcon,
} from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useEffect } from "react"

import { DisputeDialog } from "@/components/account/dispute-dialog"
import { JobTimeline } from "@/components/account/job-timeline"
import { ReviewForm } from "@/components/account/review-form"
import { RoleGate } from "@/components/auth/role-gate"
import { StatusBadge, VerifiedBadge } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import { useBilling } from "@/lib/billing-store"
import { cad, formatHour, serviceOf } from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"

import { UnlockedContact } from "./locked-contact"
import { ProAvatar } from "./pro-avatar"

/** One booking for the signed-in customer: status timeline, unlocked contact, details, review and "report an issue". */
export function JobDetail({ id }: { id: string }) {
  return (
    <RoleGate roles={["customer"]}>
      {(user) => <Job id={id} userId={user.id} userName={user.name} />}
    </RoleGate>
  )
}

function Job({
  id,
  userId,
  userName,
}: {
  id: string
  userId: string
  userName: string
}) {
  const loaded = useLoaded(300)
  const paidNow = useSearchParams().get("paid") === "1"
  const booking = useHS((s) =>
    s.bookings.find((b) => b.id === id && b.customerId === userId)
  )
  const provider = useHS((s) =>
    s.providers.find((p) => p.id === booking?.providerId)
  )
  const payment = useBilling((s) =>
    s.transactions.find((t) => t.bookingId === id && t.kind === "deposit")
  )

  useEffect(() => {
    void useBilling.persist.rehydrate()
  }, [])

  if (!loaded) return <JobSkeleton />
  if (!booking || !provider) return <JobNotFound />

  const first = provider.name.split(" ")[0]
  const date = new Date(`${booking.date}T00:00:00`).toLocaleDateString(
    "en-CA",
    { weekday: "long", month: "long", day: "numeric" }
  )

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pt-8 pb-24 sm:px-8">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 rounded-full py-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" aria-hidden /> All my jobs
      </Link>

      {paidNow && (
        <div
          role="status"
          className="mt-6 flex gap-3 rounded-3xl border border-success/30 bg-success/8 p-5"
        >
          <CheckCircle2Icon
            className="mt-0.5 size-5 shrink-0 text-success"
            aria-hidden
          />
          <div>
            <p className="font-semibold">
              Deposit paid. {first}&apos;s contact is unlocked.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              They got your job offer. We&apos;ll let you know as soon as they
              accept.
            </p>
          </div>
        </div>
      )}

      <header className="mt-6 flex flex-col items-start gap-5 rounded-[2rem] bg-sky/70 p-6 sm:flex-row sm:items-center sm:p-8">
        <ProAvatar
          provider={provider}
          className="size-20 ring-4 ring-background"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-light tracking-tight">
              {provider.name}
            </h1>
            <VerifiedBadge />
          </div>
          <p className="mt-1 text-muted-foreground">
            {serviceOf(provider.serviceId).name} · Booking #{booking.id}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </header>

      <section
        aria-labelledby="progress"
        className="mt-8 rounded-3xl border bg-card p-6"
      >
        <h2 id="progress" className="mb-5 text-lg font-semibold">
          Job progress
        </h2>
        <JobTimeline
          status={booking.status}
          cancelReason={booking.cancelReason}
          refunded={booking.refunded}
        />
      </section>

      {booking.status === "completed" && (
        <section
          aria-labelledby="review"
          className="mt-6 rounded-3xl border bg-card p-6"
        >
          <h2 id="review" className="mb-4 text-lg font-semibold">
            Leave a review
          </h2>
          <ReviewForm booking={booking} provider={provider} author={userName} />
        </section>
      )}

      {booking.status !== "cancelled" && (
        <section
          aria-labelledby="contact"
          className="mt-8 rounded-3xl border bg-card p-6"
        >
          <h2 id="contact" className="text-lg font-semibold">
            Contact {first}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Call or email to share details about the job, like photos or access
            instructions.
          </p>
          <UnlockedContact provider={provider} className="mt-4" />
        </section>
      )}

      <section
        aria-labelledby="details"
        className="mt-6 rounded-3xl border bg-card p-6"
      >
        <h2 id="details" className="text-lg font-semibold">
          Booking details
        </h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <CalendarDaysIcon className="size-4" aria-hidden />
              Date
            </dt>
            <dd className="text-end font-medium">{date}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <ClockIcon className="size-4" aria-hidden />
              Start time
            </dt>
            <dd className="font-medium">{formatHour(booking.hour)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <ZapIcon className="size-4" aria-hidden />
              Type
            </dt>
            <dd className="font-medium">
              {booking.urgent ? "Same-Day Urgent" : "Standard"}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t pt-3">
            <dt className="text-muted-foreground">Deposit paid</dt>
            <dd className="text-end font-medium">
              {cad(booking.deposit ?? booking.total)}
              {payment && (
                <span className="block text-xs font-normal text-muted-foreground">
                  {payment.cardLabel}
                </span>
              )}
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-xs text-muted-foreground">
          {booking.refunded ? (
            "This deposit was refunded to your card."
          ) : (
            <>
              The deposit counts toward your final bill. Full refund if {first}{" "}
              declines.
            </>
          )}
        </p>
      </section>

      <section
        aria-labelledby="help"
        className="mt-6 rounded-3xl border bg-card p-6"
      >
        <h2 id="help" className="text-lg font-semibold">
          Something wrong?
        </h2>
        {booking.dispute ? (
          <div
            className="mt-4 flex gap-3 rounded-2xl bg-destructive/8 p-4 text-sm"
            role="status"
          >
            <FlagIcon
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden
            />
            <div>
              <p className="font-medium">
                Issue reported: {booking.dispute.reason}
              </p>
              <p className="mt-1 text-muted-foreground">
                Sent{" "}
                {new Date(booking.dispute.at).toLocaleDateString("en-CA", {
                  month: "long",
                  day: "numeric",
                })}
                .{" "}
                {booking.dispute.resolution
                  ? booking.dispute.resolution.outcome === "refunded"
                    ? "Resolved: your deposit is refunded in full within 5 business days."
                    : "Resolved: no change to the charge."
                  : "Our team replies within 1 business day."}
              </p>
              {booking.dispute.resolution?.note && (
                <p className="mt-2 rounded-xl bg-background/70 p-3">
                  <span className="font-medium">HomeHelp:</span>{" "}
                  {booking.dispute.resolution.note}
                </p>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              No-show, poor work or a billing problem? Tell us and we&apos;ll
              step in.
            </p>
            <DisputeDialog booking={booking} userId={userId} />
          </>
        )}
      </section>
    </div>
  )
}

function JobNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-28 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <FileQuestionIcon className="size-6" aria-hidden />
      </span>
      <h1 className="mt-6 text-3xl font-light tracking-tight">
        We can&apos;t find this booking
      </h1>
      <p className="mt-3 text-muted-foreground">
        The link may be wrong, or the booking belongs to another account.
      </p>
      <Button
        variant="cta"
        size="xl"
        className="mt-8"
        nativeButton={false}
        render={<Link href="/search" />}
      >
        Find a pro
      </Button>
    </div>
  )
}

function JobSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-3xl space-y-6 px-5 pt-16 pb-24 sm:px-8"
      aria-busy
      aria-label="Loading booking"
    >
      <div className="h-32 animate-pulse rounded-[2rem] bg-muted" />
      <div className="h-36 animate-pulse rounded-3xl bg-muted" />
      <div className="h-48 animate-pulse rounded-3xl bg-muted" />
    </div>
  )
}
