import { ArrowRightIcon, CalendarClockIcon, MapPinIcon } from "lucide-react"
import Link from "next/link"

import { Stars, VerifiedBadge } from "@/components/hs/bits"
import { cad, type Provider, serviceOf } from "@/lib/hs-data"

import { LockedContact } from "./locked-contact"
import { ProAvatar } from "./pro-avatar"

/** One pro in the search results. The whole card links to their profile; contact stays locked. */
export function ProviderCard({ provider, next }: { provider: Provider; next: string | null }) {
  return (
    <article className="group relative flex flex-col rounded-3xl border bg-card p-5 transition-shadow hover:shadow-[var(--surface-shadow-raised)]">
      <div className="flex items-start gap-4">
        <ProAvatar provider={provider} className="size-16" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold tracking-tight">
              <Link href={`/providers/${provider.id}`} className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none">
                {provider.name}
              </Link>
            </h3>
            {provider.verification === "approved" && <VerifiedBadge className="relative z-10" />}
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">{serviceOf(provider.serviceId).name}{provider.yearsExp ? ` · ${provider.yearsExp} yrs experience` : ""}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <Stars rating={provider.rating} count={provider.reviewCount} />
            <span className="flex items-center gap-1 text-muted-foreground"><MapPinIcon className="size-3.5" aria-hidden />{provider.city} · {provider.distanceKm} km</span>
          </div>
        </div>
        <div className="text-end">
          <p className="text-xl font-semibold">{cad(provider.hourlyRate)}</p>
          <p className="text-xs text-muted-foreground">per hour</p>
        </div>
      </div>
      <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{provider.bio}</p>
      <LockedContact provider={provider} compact className="mt-4" />
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 text-muted-foreground">
          <CalendarClockIcon className="size-4" aria-hidden />
          {next ? <>Next: <span className="font-medium text-foreground">{next}</span></> : "Fully booked this week"}
        </span>
        <span className="flex items-center gap-1 font-medium text-primary">
          View profile <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </article>
  )
}
