"use client"

import { useEffect, useState } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"

import { DEFAULT_SETTINGS, SEED_BOOKINGS, SEED_PROVIDERS, type Settings, type Booking, type Dispute, type DocKind, type DocStatus, type JobStatus, type ProviderDoc, type Provider, type Review, type Verification } from "./hs-data"
import { SEED_REVIEWS } from "./hs-reviews"

interface HSState {
  providers: Provider[]
  bookings: Booking[]
  reviews: Review[]
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => void
  setReviewHidden: (id: string, hidden: boolean) => void
  resolveDispute: (bookingId: string, outcome: "refunded" | "no_action", note: string) => void
  /** Admin cancels a job. `refund` sends the deposit back. */
  cancelBooking: (bookingId: string, reason: string, refund: boolean) => void
  addBooking: (b: Omit<Booking, "id" | "status" | "createdAt">) => Booking
  setStatus: (id: string, status: JobStatus) => void
  setVerification: (providerId: string, v: Verification) => void
  updateProvider: (providerId: string, patch: Partial<Provider>) => void
  addProvider: (p: Provider) => void
  addReview: (r: Omit<Review, "id" | "date">) => void
  openDispute: (bookingId: string, d: Omit<Dispute, "at">) => void
  /** Adds or replaces one of the pro's documents (a new upload goes back to "pending"). */
  uploadDoc: (providerId: string, doc: Omit<ProviderDoc, "status" | "uploadedAt">) => void
  reviewDoc: (providerId: string, kind: DocKind, status: DocStatus, reason?: string) => void
  /** Sends the whole available balance to the pro's payout method. */
  requestPayout: (providerId: string, amount: number) => void
  reset: () => void
}

/** All demo state lives here and is saved in localStorage (no backend yet). */
export const useHS = create<HSState>()(
  persist(
    (set) => ({
      providers: SEED_PROVIDERS,
      bookings: SEED_BOOKINGS,
      reviews: SEED_REVIEWS,
      settings: DEFAULT_SETTINGS,
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      setReviewHidden: (id, hidden) => set((s) => ({ reviews: s.reviews.map((r) => (r.id === id ? { ...r, hidden } : r)) })),
      resolveDispute: (bookingId, outcome, note) =>
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === bookingId && b.dispute
              ? { ...b, refunded: b.refunded || outcome === "refunded", refundedAt: b.refundedAt ?? (outcome === "refunded" ? new Date().toISOString() : undefined), dispute: { ...b.dispute, resolution: { outcome, note, at: new Date().toISOString() } } }
              : b
          ),
        })),
      cancelBooking: (bookingId, reason, refund) =>
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, status: "cancelled", cancelReason: reason, refunded: b.refunded || refund, refundedAt: b.refundedAt ?? (refund ? new Date().toISOString() : undefined) } : b)),
        })),
      addBooking: (b) => {
        const booking: Booking = { ...b, id: `b${Date.now().toString().slice(-6)}`, status: "offered", createdAt: new Date().toISOString() }
        set((s) => ({ bookings: [booking, ...s.bookings] }))
        return booking
      },
      setStatus: (id, status) => set((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)) })),
      setVerification: (providerId, verification) =>
        set((s) => ({ providers: s.providers.map((p) => (p.id === providerId ? { ...p, verification } : p)) })),
      updateProvider: (providerId, patch) =>
        set((s) => ({ providers: s.providers.map((p) => (p.id === providerId ? { ...p, ...patch } : p)) })),
      // A new review also updates the pro's average rating and count.
      addReview: (r) =>
        set((s) => ({
          reviews: [{ ...r, id: `r${Date.now().toString(36)}`, date: new Date().toISOString().slice(0, 10) }, ...s.reviews],
          providers: s.providers.map((p) =>
            p.id === r.providerId
              ? { ...p, reviewCount: p.reviewCount + 1, rating: Math.round(((p.rating * p.reviewCount + r.rating) / (p.reviewCount + 1)) * 10) / 10 }
              : p
          ),
        })),
      uploadDoc: (providerId, doc) =>
        set((s) => ({
          providers: s.providers.map((p) =>
            p.id === providerId
              ? { ...p, documents: [...(p.documents ?? []).filter((d) => d.kind !== doc.kind), { ...doc, status: "pending", uploadedAt: new Date().toISOString() }] }
              : p
          ),
        })),
      reviewDoc: (providerId, kind, status, reason) =>
        set((s) => ({
          providers: s.providers.map((p) =>
            p.id === providerId ? { ...p, documents: p.documents?.map((d) => (d.kind === kind ? { ...d, status, reason: status === "rejected" ? reason : undefined } : d)) } : p
          ),
        })),
      requestPayout: (providerId, amount) =>
        set((s) => ({
          providers: s.providers.map((p) =>
            p.id === providerId && p.payoutMethod && amount > 0
              ? {
                  ...p,
                  payouts: [
                    { id: `po${Date.now().toString(36)}`, amount, to: `${p.payoutMethod.type === "bank" ? "Bank" : "Card"} •••• ${p.payoutMethod.last4}`, at: new Date().toISOString() },
                    ...(p.payouts ?? []),
                  ],
                }
              : p
          ),
        })),
      openDispute: (bookingId, d) =>
        set((s) => ({ bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, dispute: { ...d, at: new Date().toISOString() } } : b)) })),
      addProvider: (p) => set((s) => ({ providers: [...s.providers, p] })),
      reset: () => set({ providers: SEED_PROVIDERS, bookings: SEED_BOOKINGS, reviews: SEED_REVIEWS, settings: DEFAULT_SETTINGS }),
    }),
    { name: "homehelp-demo", version: 6, skipHydration: true, migrate: () => ({ providers: SEED_PROVIDERS, bookings: SEED_BOOKINGS, reviews: SEED_REVIEWS, settings: DEFAULT_SETTINGS }) as never }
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
