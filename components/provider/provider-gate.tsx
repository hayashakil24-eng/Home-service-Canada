"use client"

import { createContext, useContext } from "react"

import { RoleGate } from "@/components/auth/role-gate"
import type { User } from "@/lib/auth"
import type { Provider } from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"

const Ctx = createContext<{ user: User; providerId: string } | null>(null)

/** Wraps every /provider page: only pros get in, and the pages can ask who is signed in. */
export function ProviderGate({ children }: { children: React.ReactNode }) {
  return (
    <RoleGate roles={["provider"]}>
      {(user) => <Ctx.Provider value={{ user, providerId: user.providerId ?? "" }}>{children}</Ctx.Provider>}
    </RoleGate>
  )
}

/** The signed-in pro. `me` is undefined until the saved data has loaded. */
export function useMe(delay = 400): { user: User; me: Provider | undefined; loaded: boolean } {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useMe must be used inside ProviderGate")
  const loaded = useLoaded(delay)
  const me = useHS((s) => s.providers.find((p) => p.id === ctx.providerId))
  return { user: ctx.user, me: loaded ? me : undefined, loaded }
}

/** Grey blocks while a provider page loads. */
export function PageSkeleton({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-4" aria-busy aria-label={label}>
      <div className="h-16 w-72 animate-pulse rounded-xl bg-muted" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}
      </div>
      <div className="h-64 animate-pulse rounded-xl bg-muted" />
    </div>
  )
}

/** Small "Saved" message that hides itself. */
export function SavedNote({ show, children = "Saved" }: { show: boolean; children?: React.ReactNode }) {
  return (
    <span role="status" className="text-sm font-medium text-success">
      {show ? children : null}
    </span>
  )
}
