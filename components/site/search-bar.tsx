"use client"

import { MapPinIcon, SearchIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { normalizePostal, SERVICES, type ServiceId } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

/** "What do you need" + postal code → /search. Validates the Canadian postal code before leaving the page. */
export function SearchBar({ defaultService, defaultPostal = "", className }: { defaultService?: ServiceId; defaultPostal?: string; className?: string }) {
  const router = useRouter()
  const [service, setService] = useState<ServiceId | "">(defaultService ?? "")
  const [postal, setPostal] = useState(defaultPostal)
  const [error, setError] = useState("")

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const clean = normalizePostal(postal)
    if (!clean) return setError("Enter a Canadian postal code, like M5V 2T6.")
    setError("")
    const q = new URLSearchParams({ postal: clean })
    if (service) q.set("service", service)
    router.push(`/search?${q}`)
  }

  const field = "h-12 w-full rounded-full bg-transparent px-4 text-[0.95rem] outline-none"
  return (
    <form onSubmit={submit} noValidate className={cn("w-full", className)} role="search" aria-label="Find a pro">
      <div className="flex flex-col gap-2 rounded-[1.75rem] border bg-card p-2 shadow-[var(--surface-shadow-raised)] sm:flex-row sm:items-center sm:rounded-full">
        <label className="flex flex-1 items-center gap-2 rounded-full ps-3 focus-within:bg-muted/60">
          <SearchIcon className="size-4.5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="sr-only">Service</span>
          <select value={service} onChange={(e) => setService(e.target.value as ServiceId | "")} className={cn(field, "cursor-pointer appearance-none ps-0")}>
            <option value="">All services</option>
            {SERVICES.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <span className="hidden h-7 w-px bg-border sm:block" aria-hidden />
        <label className="flex flex-1 items-center gap-2 rounded-full ps-3 focus-within:bg-muted/60">
          <MapPinIcon className="size-4.5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="sr-only">Postal code</span>
          <input
            value={postal}
            onChange={(e) => { setPostal(e.target.value); setError("") }}
            placeholder="Postal code, e.g. M5V 2T6"
            autoComplete="postal-code"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "search-postal-error" : undefined}
            className={cn(field, "ps-0 uppercase placeholder:normal-case placeholder:text-muted-foreground")}
          />
        </label>
        <Button type="submit" variant="cta" size="xl" className="shrink-0">
          Find a pro
        </Button>
      </div>
      <p id="search-postal-error" role="alert" className={cn("mt-2 ps-5 text-sm font-medium text-destructive", !error && "sr-only")}>
        {error}
      </p>
    </form>
  )
}
