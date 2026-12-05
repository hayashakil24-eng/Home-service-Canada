"use client"

import { SearchXIcon, SlidersHorizontalIcon } from "lucide-react"
import { useSearchParams } from "next/navigation"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { cad, freeSlots, nextAvailable, nextDays, normalizePostal, SERVICES, type ServiceId } from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"
import { cn } from "@/lib/utils"

import { ProviderCard } from "./provider-card"
import { SearchBar } from "./search-bar"

type Sort = "recommended" | "price" | "rating" | "distance"
type Filters = { service: ServiceId | ""; maxRate: number; minRating: number; today: boolean }
const MAX_RATE = 150
const DEFAULTS: Filters = { service: "", maxRate: MAX_RATE, minRating: 0, today: false }

/** Search results: filters (sidebar on desktop, sheet on phones), sort, skeletons, empty state. Only verified pros are listed. */
export function SearchResults() {
  const params = useSearchParams()
  const postal = normalizePostal(params.get("postal") ?? "")
  const initialService = (SERVICES.some((s) => s.id === params.get("service")) ? params.get("service") : "") as ServiceId | ""
  const [f, setF] = useState<Filters>({ ...DEFAULTS, service: initialService })
  const [sort, setSort] = useState<Sort>("recommended")
  const loaded = useLoaded()
  const providers = useHS((s) => s.providers)
  const bookings = useHS((s) => s.bookings)

  const results = useMemo(() => {
    const today = nextDays(1)[0]
    const list = providers.filter(
      (p) =>
        p.verification === "approved" &&
        !p.suspended &&
        (!f.service || p.serviceId === f.service || !!p.services?.includes(f.service)) &&
        p.hourlyRate <= f.maxRate &&
        p.rating >= f.minRating &&
        (!f.today || freeSlots(p, today, bookings).length > 0)
    )
    const by: Record<Sort, (a: (typeof list)[0], b: (typeof list)[0]) => number> = {
      recommended: (a, b) => b.rating * Math.log(b.reviewCount + 2) - a.rating * Math.log(a.reviewCount + 2),
      price: (a, b) => a.hourlyRate - b.hourlyRate,
      rating: (a, b) => b.rating - a.rating,
      distance: (a, b) => a.distanceKm - b.distanceKm,
    }
    return [...list].sort(by[sort])
  }, [providers, bookings, f, sort])

  const serviceName = SERVICES.find((s) => s.id === f.service)?.name
  const changed = JSON.stringify({ ...f, service: "" }) !== JSON.stringify({ ...DEFAULTS, service: "" })
  const panel = <FilterPanel f={f} setF={setF} />

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-10 pb-24 sm:px-8">
      <SearchBar key={`${initialService}-${postal}`} defaultService={initialService || undefined} defaultPostal={postal ?? ""} className="max-w-3xl" />

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-24">{panel}</div>
        </aside>

        <section aria-labelledby="results-title" className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 id="results-title" className="text-3xl font-light tracking-tight sm:text-4xl">
                {serviceName ? `${serviceName} pros` : "All pros"}
                {postal && <span className="text-muted-foreground"> near {postal}</span>}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
                {loaded ? `${results.length} verified ${results.length === 1 ? "pro" : "pros"}` : "Finding pros…"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Sheet>
                <SheetTrigger render={<Button variant="outline" className="h-10 rounded-full px-4 lg:hidden" />}>
                  <SlidersHorizontalIcon aria-hidden /> Filters{changed && <span className="size-2 rounded-full bg-primary" aria-label="(active)" />}
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[85dvh] overflow-y-auto rounded-t-3xl p-6">
                  <SheetTitle>Filters</SheetTitle>
                  {panel}
                </SheetContent>
              </Sheet>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-10 cursor-pointer rounded-full border bg-card px-4 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  <option value="recommended">Recommended</option>
                  <option value="price">Lowest price</option>
                  <option value="rating">Highest rated</option>
                  <option value="distance">Closest</option>
                </select>
              </label>
            </div>
          </div>

          <div className="mt-8 grid gap-4 xl:grid-cols-2">
            {!loaded ? (
              Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)
            ) : results.length === 0 ? (
              <div className="col-span-full flex flex-col items-center rounded-3xl border border-dashed px-6 py-20 text-center">
                <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground"><SearchXIcon className="size-6" aria-hidden /></span>
                <h2 className="mt-5 text-xl font-semibold">No pros match these filters</h2>
                <p className="mt-2 max-w-sm text-muted-foreground">Try a higher price limit, a lower rating, or turn off &ldquo;Available today&rdquo;.</p>
                <Button variant="outline" className="mt-6 h-11 rounded-full px-5" onClick={() => setF({ ...DEFAULTS, service: f.service })}>
                  Reset filters
                </Button>
              </div>
            ) : (
              results.map((p) => <ProviderCard key={p.id} provider={p} next={nextAvailable(p, bookings)} />)
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function FilterPanel({ f, setF }: { f: Filters; setF: (f: Filters) => void }) {
  const chip = (active: boolean) =>
    cn("rounded-full border px-3.5 py-2 text-sm transition-colors", active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary/40")
  return (
    <div className="flex flex-col gap-8">
      <fieldset>
        <legend className="text-sm font-semibold">Service</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" aria-pressed={!f.service} className={chip(!f.service)} onClick={() => setF({ ...f, service: "" })}>All</button>
          {SERVICES.map((s) => (
            <button key={s.id} type="button" aria-pressed={f.service === s.id} className={chip(f.service === s.id)} onClick={() => setF({ ...f, service: s.id })}>
              {s.name}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <div className="flex items-center justify-between text-sm">
          <span id="rate-label" className="font-semibold">Max hourly rate</span>
          <span className="font-medium">{f.maxRate >= MAX_RATE ? "Any" : cad(f.maxRate)}</span>
        </div>
        <Slider className="mt-4" aria-labelledby="rate-label" min={30} max={MAX_RATE} step={5} value={f.maxRate} onValueChange={(v) => setF({ ...f, maxRate: Array.isArray(v) ? v[0] : v })} />
      </div>
      <fieldset>
        <legend className="text-sm font-semibold">Rating</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {[0, 4.5, 4.8].map((r) => (
            <button key={r} type="button" aria-pressed={f.minRating === r} className={chip(f.minRating === r)} onClick={() => setF({ ...f, minRating: r })}>
              {r === 0 ? "Any" : `${r}+ ★`}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex items-center justify-between gap-4 text-sm">
        <span>
          <span className="block font-semibold">Available today</span>
          <span className="text-muted-foreground">Has a free slot today</span>
        </span>
        <Switch checked={f.today} onCheckedChange={(c) => setF({ ...f, today: c })} />
      </label>
    </div>
  )
}

function CardSkeleton() {
  return (
    <div className="rounded-3xl border bg-card p-5" aria-hidden>
      <div className="flex gap-4">
        <div className="size-16 animate-pulse rounded-full bg-muted" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="h-4 w-2/5 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/4 animate-pulse rounded bg-muted" />
          <div className="h-3 w-3/5 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="mt-5 h-3 w-full animate-pulse rounded bg-muted" />
      <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-muted" />
      <div className="mt-5 h-12 animate-pulse rounded-2xl bg-muted" />
    </div>
  )
}
