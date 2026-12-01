"use client"

import { useEffect, useState } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"

import { SEED_BOOKINGS, SEED_PROVIDERS, type Booking, type JobStatus, type Provider, type Verification } from "./hs-data"

interface HSState {
  providers: Provider[]
  bookings: Booking[]
  addBooking: (b: Omit<Booking, "id" | "status">) => Booking
  setStatus: (id: string, status: JobStatus) => void
  setVerification: (providerId: string, v: Verification) => void
  updateProvider: (providerId: string, patch: Partial<Provider>) => void
  reset: () => void
}

/** All demo state lives here and is saved in localStorage (no backend yet). */
export const useHS = create<HSState>()(
  persist(
    (set) => ({
      providers: SEED_PROVIDERS,
      bookings: SEED_BOOKINGS,
      addBooking: (b) => {
        const booking: Booking = { ...b, id: `b${Date.now().toString().slice(-6)}`, status: "pending" }
        set((s) => ({ bookings: [booking, ...s.bookings] }))
        return booking
      },
      setStatus: (id, status) => set((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)) })),
      setVerification: (providerId, verification) =>
        set((s) => ({ providers: s.providers.map((p) => (p.id === providerId ? { ...p, verification } : p)) })),
      updateProvider: (providerId, patch) =>
        set((s) => ({ providers: s.providers.map((p) => (p.id === providerId ? { ...p, ...patch } : p)) })),
      reset: () => set({ providers: SEED_PROVIDERS, bookings: SEED_BOOKINGS }),
    }),
    { name: "homehelp-demo", skipHydration: true }
  )
)

/** Loads saved state after mount, plus a short fake delay so skeletons are visible (like a real API). */
export function useLoaded(delay = 600) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    useHS.persist.rehydrate()
    const t = setTimeout(() => setLoaded(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return loaded
}
