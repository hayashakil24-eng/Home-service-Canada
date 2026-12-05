"use client"

import { ArrowLeftIcon, ArrowRightIcon, BriefcaseIcon, CalendarDaysIcon, ClockIcon, InfoIcon, LockIcon, LockOpenIcon, MapPinIcon, MessageSquareIcon, ShieldCheckIcon, UserXIcon, ZapIcon } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

import { Stars, VerifiedBadge } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { useNotifications } from "@/features/notifications/store"
import { useSession } from "@/lib/auth-store"
import { useBilling } from "@/lib/billing-store"
import { cad, depositFor, formatHour, freeSlots, nextDays, type Provider, serviceOf } from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"
import { cn } from "@/lib/utils"

import { LockedContact, UnlockedContact } from "./locked-contact"
import { ProAvatar } from "./pro-avatar"
import { ReviewCard } from "./review-card"
import { UnlockDialog } from "./unlock-dialog"

/** Public pro profile. Contact is locked until this customer pays a booking deposit ("Unlock & Book"). */
export function ProviderProfile({ id }: { id: string }) {
  const loaded = useLoaded()
  const provider = useHS((s) => s.providers.find((p) => p.id === id))
  if (!loaded) return <ProfileSkeleton />
  if (!provider || provider.verification !== "approved" || provider.suspended) return <NotAvailable />
  return <Profile provider={provider} />
}

function Profile({ provider: p }: { provider: Provider }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user } = useSession()
  const bookings = useHS((s) => s.bookings)
  const allReviews = useHS((s) => s.reviews)
  const reviews = useMemo(() => allReviews.filter((r) => r.providerId === p.id && !r.hidden), [allReviews, p.id])
  const [showAll, setShowAll] = useState(false)

  const days = useMemo(() => nextDays(7), [])
  const [dayIdx, setDayIdx] = useState(0)
  const [hour, setHour] = useState<number | null>(null)
  const [urgent, setUrgent] = useState(false)
  const [slotError, setSlotError] = useState("")
  useEffect(() => {
    void useBilling.persist.rehydrate()
    void useNotifications.persist.rehydrate()
  }, [])
  const [payOpen, setPayOpen] = useState(false)
  const [payKey, setPayKey] = useState(0) // new key = fresh dialog each time it opens
  // A paid booking with this pro unlocks their contact for this customer.
  const unlockedBooking = user ? bookings.find((b) => b.providerId === p.id && b.customerId === user.id && b.paid && b.status !== "declined") : undefined
  const slots = freeSlots(p, days[dayIdx], bookings)
  const urgentFee = useHS((s) => s.settings.urgentFee)
  const deposit = depositFor(p, urgent, urgentFee)
  const service = serviceOf(p.serviceId)
  const when = hour === null ? null : `${dayIdx === 0 ? "Today" : days[dayIdx].toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" })}, ${formatHour(hour)}`

  function toggleUrgent(on: boolean) {
    setUrgent(on)
    if (on) {
      setDayIdx(0)
      setHour(freeSlots(p, days[0], bookings)[0] ?? null)
    }
  }

  function unlock() {
    if (hour === null) {
      setSlotError("Pick a day and time first.")
      document.getElementById("availability")?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    if (!user) return router.push(`/login?next=${encodeURIComponent(pathname)}`)
    if (user.role !== "customer") return toast.add({ type: "error", title: "Use a customer account to book", description: "Pro and admin accounts can't book jobs." })
    setPayKey((k) => k + 1)
    setPayOpen(true)
  }

  const cta = (
    <Button variant="cta" size="xl" className="w-full min-w-0 flex-1" onClick={unlock}>
      {unlockedBooking ? <CalendarDaysIcon aria-hidden /> : <LockIcon aria-hidden />} {unlockedBooking ? "Book another time" : "Unlock & Book"}<span className="max-sm:hidden"> · {cad(deposit)}</span>
    </Button>
  )

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-32 sm:px-8 lg:pb-24">
      <Link href={`/search?service=${p.serviceId}`} className="inline-flex items-center gap-1.5 rounded-full py-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" aria-hidden /> All {service.name.toLowerCase()} pros
      </Link>

      {/* Header */}
      <header className="mt-6 flex flex-col gap-6 rounded-[2rem] bg-sky/70 p-6 sm:flex-row sm:items-center sm:p-10">
        <ProAvatar provider={p} className="size-28 ring-4 ring-background sm:size-32" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-4xl font-light tracking-tight sm:text-5xl">{p.name}</h1>
            <VerifiedBadge />
          </div>
          <p className="mt-2 text-lg text-muted-foreground">{service.name} pro · {p.city}</p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li><Stars rating={p.rating} count={p.reviewCount} /></li>
            {p.yearsExp && <li className="flex items-center gap-1.5"><BriefcaseIcon className="size-4 text-muted-foreground" aria-hidden />{p.yearsExp} years experience</li>}
            <li className="flex items-center gap-1.5"><ShieldCheckIcon className="size-4 text-muted-foreground" aria-hidden />{p.jobsDone} jobs done</li>
            <li className="flex items-center gap-1.5"><MapPinIcon className="size-4 text-muted-foreground" aria-hidden />{p.distanceKm} km away</li>
          </ul>
        </div>
        <div className="sm:text-end">
          <p className="text-4xl font-light">{cad(p.hourlyRate)}</p>
          <p className="text-sm text-muted-foreground">per hour</p>
        </div>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-12">
          <section aria-labelledby="about">
            <h2 id="about" className="text-2xl font-light tracking-tight">About {p.name.split(" ")[0]}</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">{p.bio || "This pro hasn't written a bio yet."}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {service.jobs.map((j) => <li key={j} className="rounded-full border bg-card px-3.5 py-1.5 text-sm">{j}</li>)}
            </ul>
          </section>

          <section aria-labelledby="contact" className="rounded-3xl border bg-card p-6">
            <h2 id="contact" className="flex items-center gap-2 text-lg font-semibold">
              {unlockedBooking ? <LockOpenIcon className="size-4.5 text-success" aria-hidden /> : <LockIcon className="size-4.5 text-primary" aria-hidden />} Contact details
            </h2>
            {unlockedBooking ? (
              <>
                <UnlockedContact provider={p} className="mt-4" />
                <Link href={`/jobs/${unlockedBooking.id}`} className="mt-4 inline-flex items-center gap-1.5 rounded-full py-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
                  View your booking <ArrowRightIcon className="size-3.5" aria-hidden />
                </Link>
              </>
            ) : (
              <>
                <LockedContact provider={p} className="mt-4" />
                <p className="mt-4 flex gap-2 text-sm leading-relaxed text-muted-foreground">
                  <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>Pay a <b className="text-foreground">{cad(deposit)}</b> booking deposit (one hour) to unlock {p.name.split(" ")[0]}&apos;s phone and email. They get your job offer at the same moment. The deposit counts toward your final bill, and you get it back in full if they decline.</span>
                </p>
              </>
            )}
          </section>

          <section id="availability" aria-labelledby="availability-title" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="availability-title" className="text-2xl font-light tracking-tight">Pick a time</h2>
              <label className="flex items-center gap-3 rounded-full border bg-card py-2 ps-4 pe-2 text-sm">
                <ZapIcon className="size-4 text-urgent" aria-hidden />
                <span><b>Same-Day Urgent</b> <span className="text-muted-foreground">+{Math.round(urgentFee * 100)}%</span></span>
                <Switch checked={urgent} onCheckedChange={toggleUrgent} aria-label="Same-Day Urgent" />
              </label>
            </div>
            <div className="mt-5 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Day">
              {days.map((d, i) => {
                const n = freeSlots(p, d, bookings).length
                return (
                  <button
                    key={i}
                    role="tab"
                    aria-selected={dayIdx === i}
                    disabled={urgent && i > 0}
                    onClick={() => { setDayIdx(i); setHour(null); setSlotError("") }}
                    className={cn("flex min-w-[4.5rem] shrink-0 flex-col items-center rounded-2xl border bg-card px-3 py-3 text-sm transition-colors disabled:opacity-40", dayIdx === i ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40")}
                  >
                    <span className={cn("text-xs", dayIdx !== i && "text-muted-foreground")}>{i === 0 ? "Today" : d.toLocaleDateString("en-CA", { weekday: "short" })}</span>
                    <span className="mt-0.5 text-lg font-semibold">{d.getDate()}</span>
                    <span className={cn("text-[0.7rem]", dayIdx !== i && "text-muted-foreground")}>{n ? `${n} free` : "Full"}</span>
                  </button>
                )
              })}
            </div>
            {slots.length ? (
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Start time">
                {slots.map((h) => (
                  <button key={h} role="radio" aria-checked={hour === h} onClick={() => { setHour(h); setSlotError("") }} className={cn("h-11 rounded-xl border bg-card text-sm font-medium transition-colors", hour === h ? "border-primary bg-accent text-accent-foreground ring-2 ring-primary/30" : "hover:border-primary/40")}>
                    {formatHour(h)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-4 flex items-center gap-2 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground"><CalendarDaysIcon className="size-4" aria-hidden /> No free times on this day. Try another day.</p>
            )}
            {slotError && <p role="alert" className="mt-3 text-sm font-medium text-destructive">{slotError}</p>}
          </section>

          <section aria-labelledby="reviews-title">
            <div className="flex items-end justify-between">
              <h2 id="reviews-title" className="text-2xl font-light tracking-tight">Reviews</h2>
              <Stars rating={p.rating} count={p.reviewCount} />
            </div>
            {reviews.length ? (
              <>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {(showAll ? reviews : reviews.slice(0, 4)).map((r) => <ReviewCard key={r.id} review={r} />)}
                </div>
                {reviews.length > 4 && !showAll && (
                  <Button variant="outline" className="mt-5 h-11 rounded-full px-5" onClick={() => setShowAll(true)}>Show all {reviews.length} reviews</Button>
                )}
              </>
            ) : (
              <p className="mt-5 flex items-center gap-2 rounded-2xl border border-dashed p-6 text-muted-foreground"><MessageSquareIcon className="size-4" aria-hidden /> No reviews yet. Reviews appear after completed jobs.</p>
            )}
          </section>
        </div>

        {/* Booking card (desktop) */}
        <aside className="hidden lg:block" aria-label="Book this pro">
          <div className="sticky top-24 rounded-3xl border bg-card p-6 shadow-[var(--surface-shadow-raised)]">
            <p className="text-sm text-muted-foreground">Deposit today</p>
            <p className="mt-1 text-4xl font-light">{cad(deposit)}</p>
            <p className="mt-1 text-sm text-muted-foreground">1 hr at {cad(p.hourlyRate)}{urgent && " + 25% urgent"} · counts toward your bill</p>
            <dl className="mt-6 space-y-3 border-t pt-5 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Service</dt><dd className="font-medium">{service.name}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">When</dt><dd className={cn("font-medium", !when && "text-muted-foreground")}>{when ?? "Pick a time"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted-foreground">Type</dt><dd className="font-medium">{urgent ? "Same-Day Urgent" : "Standard"}</dd></div>
            </dl>
            <div className="mt-6">{cta}</div>
            <ul className="mt-5 space-y-2 text-xs text-muted-foreground">
              <li className="flex gap-2"><ShieldCheckIcon className="size-3.5 shrink-0" aria-hidden /> Full refund if the pro declines</li>
              <li className="flex gap-2"><ClockIcon className="size-3.5 shrink-0" aria-hidden /> Free cancellation up to 24 h before</li>
            </ul>
          </div>
        </aside>
      </div>

      {user && hour !== null && when && (
        <UnlockDialog key={payKey} open={payOpen} onOpenChange={setPayOpen} provider={p} user={user} deposit={deposit} slot={{ day: days[dayIdx], hour, urgent, label: when }} />
      )}

      {/* Sticky booking bar (phones + tablets) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 px-5 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-3xl items-center gap-4">
          <div className="shrink-0">
            <p className="text-lg leading-tight font-semibold">{cad(deposit)}</p>
            <p className="text-xs text-muted-foreground">{when ?? "deposit · pick a time"}</p>
          </div>
          {cta}
        </div>
      </div>
    </div>
  )
}

function NotAvailable() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-5 py-28 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground"><UserXIcon className="size-6" aria-hidden /></span>
      <h1 className="mt-6 text-3xl font-light tracking-tight">This pro isn&apos;t available</h1>
      <p className="mt-3 text-muted-foreground">They may still be getting verified, or the link is wrong. Plenty of other verified pros are ready to help.</p>
      <Button variant="cta" size="xl" className="mt-8" nativeButton={false} render={<Link href="/search" />}>Find another pro</Button>
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-16 pb-24 sm:px-8" aria-busy aria-label="Loading profile">
      <div className="flex items-center gap-6 rounded-[2rem] bg-sky/70 p-10">
        <div className="size-32 animate-pulse rounded-full bg-muted" />
        <div className="flex-1 space-y-3"><div className="h-10 w-1/3 animate-pulse rounded-lg bg-muted" /><div className="h-4 w-1/4 animate-pulse rounded bg-muted" /><div className="h-4 w-1/2 animate-pulse rounded bg-muted" /></div>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4"><div className="h-6 w-40 animate-pulse rounded bg-muted" /><div className="h-24 animate-pulse rounded-2xl bg-muted" /><div className="h-40 animate-pulse rounded-2xl bg-muted" /></div>
        <div className="hidden h-80 animate-pulse rounded-3xl bg-muted lg:block" />
      </div>
    </div>
  )
}
