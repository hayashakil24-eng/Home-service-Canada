"use client"

import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  ShieldCheckIcon,
  ZapIcon,
} from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"

import { Initials, Stars, VerifiedBadge } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  cad,
  formatHour,
  freeSlots,
  nextDays,
  SERVICES,
  TAX_RATE,
  toISODate,
  URGENT_FEE,
  type Booking,
} from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"
import { cn } from "@/lib/utils"

export function ProviderDetail({ id }: { id: string }) {
  const loaded = useLoaded()
  const provider = useHS((s) => s.providers.find((p) => p.id === id))
  const bookings = useHS((s) => s.bookings)
  const addBooking = useHS((s) => s.addBooking)

  const days = useMemo(() => nextDays(7), [])
  const [dayIdx, setDayIdx] = useState(0)
  const [hour, setHour] = useState<number | null>(null)
  const [urgent, setUrgent] = useState(false)
  const [name, setName] = useState("")
  const [postal, setPostal] = useState("")
  const [error, setError] = useState("")
  const [done, setDone] = useState<Booking | null>(null)

  if (!loaded) return <DetailSkeleton />
  if (!provider || provider.verification === "rejected")
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-heading text-2xl font-bold">Provider not found</h1>
        <Button
          render={<Link href="/" />}
          nativeButton={false}
          className="mt-6"
        >
          Back to search
        </Button>
      </div>
    )

  const slots = freeSlots(provider, days[dayIdx], bookings)
  const todaySlots = freeSlots(provider, days[0], bookings)
  const base = provider.hourlyRate
  const fee = urgent ? base * URGENT_FEE : 0
  const tax = (base + fee) * TAX_RATE
  const total = Math.round((base + fee + tax) * 100) / 100
  const service = SERVICES.find((s) => s.id === provider.serviceId)

  function toggleUrgent(on: boolean) {
    setUrgent(on)
    if (on) {
      setDayIdx(0)
      setHour(todaySlots[0] ?? null)
    }
  }

  function book() {
    if (hour === null) return setError("Pick a time slot first.")
    if (name.trim().length < 2)
      return setError("Enter your name so the pro knows who to expect.")
    setError("")
    const b = addBooking({
      providerId: provider!.id,
      customerName: name.trim(),
      postal: postal.trim().toUpperCase() || "—",
      date: toISODate(days[dayIdx]),
      hour,
      urgent,
      total,
    })
    setDone(b)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  if (done)
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <CheckCircle2Icon
          className="mx-auto size-14 text-success"
          aria-hidden
        />
        <h1 className="mt-5 font-heading text-3xl font-bold tracking-tight">
          You’re booked!
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          {provider.name} will see your request now and confirm shortly.
        </p>
        <dl className="mt-8 grid grid-cols-2 gap-4 rounded-2xl border bg-card p-6 text-left">
          <div>
            <dt className="text-sm text-muted-foreground">Booking #</dt>
            <dd className="font-semibold">{done.id}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">When</dt>
            <dd className="font-semibold">
              {days[dayIdx].toLocaleDateString("en-CA", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
              , {formatHour(done.hour)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Total (incl. tax)</dt>
            <dd className="font-semibold">{cad(done.total)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Type</dt>
            <dd className="font-semibold">
              {done.urgent ? "Same-Day Urgent" : "Standard"}
            </dd>
          </div>
        </dl>
        <Button
          render={<Link href="/" />}
          nativeButton={false}
          className="mt-8 h-11 rounded-xl px-6"
        >
          Book another service
        </Button>
      </div>
    )

  const summary = (
    <>
      <dl className="space-y-2 text-sm">
        <Row label={`${cad(base)} × 1 hr (estimate)`} value={cad(base)} />
        {urgent && <Row label="Same-Day Urgent (+25%)" value={cad(fee)} />}
        <Row label="HST (13%)" value={cad(tax)} />
        <div className="flex justify-between border-t pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd>{cad(total)}</dd>
        </div>
      </dl>
    </>
  )

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-36 sm:px-6 lg:pb-16">
      <Link
        href={`/search?service=${provider.serviceId}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" aria-hidden /> All{" "}
        {service?.name.toLowerCase()} pros
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          {/* Profile */}
          <div className="flex items-start gap-5">
            <Initials name={provider.name} className="size-20 text-2xl" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-heading text-3xl font-bold tracking-tight">
                  {provider.name}
                </h1>
                {provider.verification === "approved" && <VerifiedBadge />}
              </div>
              <p className="mt-1 text-muted-foreground">
                {service?.name} · {provider.city} · {provider.distanceKm} km
                away
              </p>
              <div className="mt-2">
                <Stars rating={provider.rating} count={provider.reviewCount} />
              </div>
            </div>
          </div>
          <p className="mt-6 max-w-prose text-lg">{provider.bio}</p>

          {provider.verification === "approved" ? (
            <div className="mt-6 flex gap-3 rounded-xl border border-success/30 bg-success/8 p-4">
              <ShieldCheckIcon
                className="size-5 shrink-0 text-success"
                aria-hidden
              />
              <p className="text-sm">
                <span className="font-semibold">Verified by HomeHelp.</span>{" "}
                Government ID, trade licence and $2M liability insurance
                checked.
              </p>
            </div>
          ) : (
            <p className="mt-6 rounded-xl border bg-muted/50 p-4 text-sm text-muted-foreground">
              This pro’s documents are still being reviewed.
            </p>
          )}

          {/* Urgent */}
          <div className="mt-10 flex items-center justify-between gap-4 rounded-xl border p-4">
            <div>
              <p className="flex items-center gap-1.5 font-semibold">
                <ZapIcon className="size-4 text-destructive" aria-hidden />{" "}
                Same-Day Urgent
              </p>
              <p className="text-sm text-muted-foreground">
                {todaySlots.length
                  ? "Get help today. +25% priority fee."
                  : "No same-day slots left today."}
              </p>
            </div>
            <Switch
              checked={urgent}
              onCheckedChange={toggleUrgent}
              disabled={!todaySlots.length}
              aria-label="Same-Day Urgent"
            />
          </div>

          {/* Day picker */}
          <h2 className="mt-10 font-heading text-xl font-semibold">
            Pick a time
          </h2>
          <div
            className="mt-4 flex gap-2 overflow-x-auto pb-2"
            role="radiogroup"
            aria-label="Day"
          >
            {days.map((d, i) => {
              const count = freeSlots(provider, d, bookings).length
              const active = i === dayIdx
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={urgent && i > 0}
                  onClick={() => {
                    setDayIdx(i)
                    setHour(null)
                  }}
                  className={cn(
                    "flex w-18 shrink-0 flex-col items-center rounded-xl border px-2 py-3 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                >
                  <span className="font-medium">
                    {i === 0
                      ? "Today"
                      : d.toLocaleDateString("en-CA", { weekday: "short" })}
                  </span>
                  <span className="font-heading text-xl font-bold">
                    {d.getDate()}
                  </span>
                  <span
                    className={cn(
                      "text-xs",
                      active
                        ? "text-primary-foreground/90"
                        : "text-muted-foreground"
                    )}
                  >
                    {count ? `${count} open` : "Full"}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Slots */}
          <div
            className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4"
            role="radiogroup"
            aria-label="Time"
          >
            {slots.length === 0 ? (
              <p className="col-span-full rounded-xl border border-dashed p-6 text-center text-muted-foreground">
                No open times this day. Try another day.
              </p>
            ) : (
              slots.map((h) => (
                <button
                  key={h}
                  type="button"
                  role="radio"
                  aria-checked={hour === h}
                  onClick={() => setHour(h)}
                  className={cn(
                    "h-11 rounded-xl border text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    hour === h
                      ? "border-primary bg-primary text-primary-foreground"
                      : "hover:border-primary hover:bg-accent"
                  )}
                >
                  {formatHour(h)}
                </button>
              ))
            )}
          </div>

          {/* Details */}
          <h2 className="mt-10 font-heading text-xl font-semibold">
            Your details
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Full name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-base font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
            <label className="text-sm font-semibold">
              Postal code
              <input
                value={postal}
                onChange={(e) => setPostal(e.target.value)}
                autoComplete="postal-code"
                maxLength={7}
                placeholder="M5V 2T6"
                className="mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-base font-normal uppercase outline-none placeholder:normal-case focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </label>
          </div>
          {error && (
            <p
              role="alert"
              className="mt-4 text-sm font-medium text-destructive"
            >
              {error}
            </p>
          )}
        </div>

        {/* Desktop: sticky summary card */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border bg-card p-6 shadow-sm">
            <p>
              <span className="font-heading text-3xl font-bold">
                {cad(provider.hourlyRate)}
              </span>
              <span className="text-muted-foreground">/hr</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {hour !== null
                ? `${days[dayIdx].toLocaleDateString("en-CA", { weekday: "long", month: "short", day: "numeric" })} at ${formatHour(hour)}`
                : "Select a time to continue"}
            </p>
            <div className="mt-6">{summary}</div>
            <Button
              onClick={book}
              className="mt-6 h-12 w-full rounded-xl text-base"
            >
              {urgent ? "Book urgent visit" : "Book now"}
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Free cancellation up to 2 hours before.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile: sticky bottom CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.25)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-heading text-xl font-bold">{cad(total)}</p>
            <p className="truncate text-xs text-muted-foreground">
              {hour !== null
                ? `${dayIdx === 0 ? "Today" : days[dayIdx].toLocaleDateString("en-CA", { weekday: "short", day: "numeric" })} · ${formatHour(hour)}${urgent ? " · Urgent" : ""}`
                : "Incl. HST · pick a time"}
            </p>
          </div>
          <Button
            onClick={book}
            className="h-12 shrink-0 rounded-xl px-6 text-base"
          >
            {urgent ? "Book urgent" : "Book now"}
          </Button>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-busy>
      <Skeleton className="h-4 w-32" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex items-start gap-5">
            <Skeleton className="size-20 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-8 w-64 max-w-full" />
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="mt-6 h-16 w-full" />
          <div className="mt-10 flex gap-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-20 w-18 shrink-0 rounded-xl" />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-11 rounded-xl" />
            ))}
          </div>
        </div>
        <Skeleton className="hidden h-80 rounded-2xl lg:block" />
      </div>
    </div>
  )
}
