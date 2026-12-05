"use client"

import { SearchIcon } from "lucide-react"

import { PageSkeleton } from "@/components/provider/provider-gate"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { useLoaded } from "@/lib/hs-store"

/** Shows grey blocks until the saved demo data has loaded, then the page. */
export function AdminLoad({
  label,
  children,
}: {
  label: string
  children: () => React.ReactNode
}) {
  const loaded = useLoaded(300)
  return loaded ? <>{children()}</> : <PageSkeleton label={label} />
}

export function SearchBox({
  value,
  onChange,
  label,
  className,
}: {
  value: string
  onChange: (v: string) => void
  label: string
  className?: string
}) {
  return (
    <div className={cn("relative w-full sm:max-w-xs", className)}>
      <SearchIcon
        className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={label}
        aria-label={label}
        className="h-10 ps-9"
      />
    </div>
  )
}

/** A row of filter buttons with counts. One is always on. */
export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string; count?: number }[]
  value: T
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {o.label}
          {o.count !== undefined && (
            <span className="tabular-nums opacity-80">{o.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}

/** Card frame for a table; scrolls sideways on small screens instead of squashing. */
export function TableCard({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-xs text-muted-foreground xl:hidden">Swipe the table sideways to see more →</p>
      <div className="overflow-x-auto rounded-xl border bg-card [&_table]:min-w-[44rem]">{children}</div>
    </div>
  )
}

export const shortDate = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString(
    "en-CA",
    { month: "short", day: "numeric" }
  )

export const matches = (q: string, ...fields: (string | undefined)[]) => {
  const t = q.trim().toLowerCase()
  return !t || fields.some((f) => f?.toLowerCase().includes(t))
}
