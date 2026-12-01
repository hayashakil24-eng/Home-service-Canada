"use client"

import { CalendarClockIcon, MapPinIcon, SearchXIcon } from "lucide-react"
import Link from "next/link"
import { useMemo, useState } from "react"

import { Initials, Stars, VerifiedBadge } from "@/components/hs/bits"
import { Button } from "@/components/ui/button"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { cad, nextAvailable, SERVICES, type ServiceId } from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"

type Sort = "recommended" | "price" | "rating" | "distance"

export function SearchResults({
  postal,
  service,
}: {
  postal: string
  service: string
}) {
  const loaded = useLoaded()
  const providers = useHS((s) => s.providers)
  const bookings = useHS((s) => s.bookings)
  const [sort, setSort] = useState<Sort>("recommended")
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const svc = SERVICES.find((s) => s.id === service) ?? SERVICES[0]

  const list = useMemo(() => {
    const rows = providers.filter(
      (p) =>
        p.serviceId === (svc.id as ServiceId) &&
        p.verification !== "rejected" &&
        (!verifiedOnly || p.verification === "approved")
    )
    const by: Record<
      Sort,
      (a: (typeof rows)[0], b: (typeof rows)[0]) => number
    > = {
      // Verified first, then rating: trust before price.
      recommended: (a, b) =>
        Number(b.verification === "approved") -
          Number(a.verification === "approved") || b.rating - a.rating,
      price: (a, b) => a.hourlyRate - b.hourlyRate,
      rating: (a, b) => b.rating - a.rating,
      distance: (a, b) => a.distanceKm - b.distanceKm,
    }
    return [...rows].sort(by[sort])
  }, [providers, svc.id, verifiedOnly, sort])

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          {svc.name} pros near you
        </h1>
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <MapPinIcon className="size-4" aria-hidden />
          {postal || "All of Canada"} ·{" "}
          <Link
            href="/"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Change
          </Link>
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b pb-5">
        <label className="flex items-center gap-2 text-sm font-medium">
          <Switch checked={verifiedOnly} onCheckedChange={setVerifiedOnly} />
          Verified pros only
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          Sort by
          <NativeSelect
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
          >
            <NativeSelectOption value="recommended">
              Recommended
            </NativeSelectOption>
            <NativeSelectOption value="price">Lowest price</NativeSelectOption>
            <NativeSelectOption value="rating">
              Highest rated
            </NativeSelectOption>
            <NativeSelectOption value="distance">Closest</NativeSelectOption>
          </NativeSelect>
        </label>
      </div>

      <div className="mt-6 grid gap-4" aria-busy={!loaded} aria-live="polite">
        {!loaded ? (
          Array.from({ length: 3 }, (_, i) => <CardSkeleton key={i} />)
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed px-6 py-16 text-center">
            <SearchXIcon
              className="size-10 text-muted-foreground"
              aria-hidden
            />
            <h2 className="mt-4 font-heading text-lg font-semibold">
              No pros match these filters
            </h2>
            <p className="mt-1 text-muted-foreground">
              Try turning off “Verified pros only” or pick another service.
            </p>
          </div>
        ) : (
          list.map((p) => {
            const next = nextAvailable(p, bookings)
            return (
              <article
                key={p.id}
                className="flex flex-col gap-5 rounded-2xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:p-6"
              >
                <Initials name={p.name} className="size-14 text-lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-lg font-semibold">
                      {p.name}
                    </h2>
                    {p.verification === "approved" && <VerifiedBadge />}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <Stars rating={p.rating} count={p.reviewCount} />
                    <span>
                      {p.city} · {p.distanceKm} km
                    </span>
                    <span>{p.jobsDone} jobs done</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm">{p.bio}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-success">
                    <CalendarClockIcon className="size-4" aria-hidden />
                    {next
                      ? `Next available: ${next}`
                      : "Fully booked this week"}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 border-t pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                  <p>
                    <span className="font-heading text-2xl font-bold">
                      {cad(p.hourlyRate)}
                    </span>
                    <span className="text-sm text-muted-foreground">/hr</span>
                  </p>
                  <Button
                    render={<Link href={`/providers/${p.id}`} />}
                    nativeButton={false}
                    className="h-11 rounded-xl px-5 text-base"
                  >
                    View & book
                  </Button>
                </div>
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}

function CardSkeleton() {
  return (
    <div
      className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:p-6"
      aria-hidden
    >
      <Skeleton className="size-14 rounded-full" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-11 w-32 rounded-xl" />
      </div>
    </div>
  )
}
