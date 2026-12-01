"use client"

import {
  BadgeCheckIcon,
  CalendarCheckIcon,
  DropletsIcon,
  HammerIcon,
  MapPinIcon,
  SparklesIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { normalizePostal, SERVICES, type ServiceId } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

const ICONS: Record<ServiceId, LucideIcon> = {
  plumbing: DropletsIcon,
  electrical: ZapIcon,
  cleaning: SparklesIcon,
  handyman: HammerIcon,
}

const TRUST = [
  {
    icon: BadgeCheckIcon,
    title: "Verified pros",
    text: "ID, trade licence and insurance checked before anyone can take a job.",
  },
  {
    icon: CalendarCheckIcon,
    title: "Real-time booking",
    text: "See open slots and book instantly. No back-and-forth quotes.",
  },
  {
    icon: ZapIcon,
    title: "Same-day urgent",
    text: "Burst pipe? Power out? Get a pro today with Same-Day Urgent.",
  },
]

export default function HomePage() {
  const router = useRouter()
  const [postal, setPostal] = useState("")
  const [service, setService] = useState<ServiceId>("plumbing")
  const [error, setError] = useState("")

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const clean = normalizePostal(postal)
    if (!clean) {
      setError("Enter a valid Canadian postal code, like M5V 2T6.")
      return
    }
    router.push(
      `/search?postal=${encodeURIComponent(clean)}&service=${service}`
    )
  }

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-24 sm:pb-24">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Trusted local pros across Canada
          </p>
          <h1 className="mt-3 font-heading text-4xl leading-tight font-bold tracking-tight text-balance sm:text-6xl">
            Home repairs, booked in minutes.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground">
            Compare verified plumbers, electricians, cleaners and handymen near
            you by price, rating and real availability.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="mt-10 rounded-2xl border bg-card p-5 shadow-sm sm:p-6"
          noValidate
        >
          <fieldset>
            <legend className="text-sm font-semibold">What do you need?</legend>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SERVICES.map((s) => {
                const Icon = ICONS[s.id]
                const active = service === s.id
                return (
                  <label
                    key={s.id}
                    className={cn(
                      "flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                      active ? "border-primary bg-accent" : "hover:bg-muted"
                    )}
                  >
                    <input
                      type="radio"
                      name="service"
                      value={s.id}
                      checked={active}
                      onChange={() => setService(s.id)}
                      className="sr-only"
                    />
                    <Icon
                      className={cn(
                        "size-6",
                        active ? "text-primary" : "text-muted-foreground"
                      )}
                      aria-hidden
                    />
                    <span className="font-semibold">{s.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {s.blurb}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="flex-1">
              <label htmlFor="postal" className="text-sm font-semibold">
                Postal code
              </label>
              <div className="relative mt-2">
                <MapPinIcon
                  className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <input
                  id="postal"
                  value={postal}
                  onChange={(e) => {
                    setPostal(e.target.value)
                    setError("")
                  }}
                  placeholder="M5V 2T6"
                  autoComplete="postal-code"
                  maxLength={7}
                  aria-invalid={!!error}
                  aria-describedby={error ? "postal-error" : undefined}
                  className="h-12 w-full rounded-xl border border-input bg-background pr-3 pl-10 text-base uppercase outline-none placeholder:normal-case focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                />
              </div>
              {error && (
                <p
                  id="postal-error"
                  role="alert"
                  className="mt-2 text-sm font-medium text-destructive"
                >
                  {error}
                </p>
              )}
            </div>
            <Button
              type="submit"
              className="h-12 rounded-xl px-6 text-base sm:mt-7"
            >
              Find pros near me
            </Button>
          </div>
        </form>
      </section>

      <section className="border-t bg-muted/40">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:grid-cols-3 sm:px-6">
          {TRUST.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="size-7 text-primary" aria-hidden />
              <h2 className="mt-4 font-heading text-lg font-semibold">
                {title}
              </h2>
              <p className="mt-2 text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
