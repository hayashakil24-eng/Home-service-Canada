"use client"

import { useNotifications } from "@/features/notifications/store"

import { useAuth } from "./auth-store"
import { useBilling } from "./billing-store"
import { cad, type Booking } from "./hs-data"
import { useHS } from "./hs-store"

/**
 * Admin actions that change data AND tell the people involved.
 * Mock only: with a real backend these become server calls with an admin check.
 */

async function notify(
  userId: string | undefined,
  title: string,
  body: string,
  href: string
) {
  if (!userId) return
  // Load saved notifications first, or the new one would overwrite them.
  if (!useNotifications.persist.hasHydrated())
    await useNotifications.persist.rehydrate()
  useNotifications
    .getState()
    .add({ userId, title, body, href, category: "job" })
}

/** Puts a refund line in the customer's billing (only for bookings made from a site account). */
async function addRefund(b: Booking) {
  if (!b.customerId) return
  if (!useBilling.persist.hasHydrated()) await useBilling.persist.rehydrate()
  const billing = useBilling.getState()
  const paid = billing.transactions.find(
    (t) => t.bookingId === b.id && t.kind !== "refund"
  )
  if (
    billing.transactions.some(
      (t) => t.bookingId === b.id && t.kind === "refund"
    )
  )
    return
  billing.addTransaction({
    userId: b.customerId,
    bookingId: b.id,
    kind: "refund",
    description: `Refund · booking #${b.id}`,
    amount: b.total,
    cardLabel: paid?.cardLabel ?? "Original card",
  })
}

const proUserId = (providerId: string) =>
  useAuth.getState().users.find((u) => u.providerId === providerId)?.id

export async function resolveDispute(
  bookingId: string,
  outcome: "refunded" | "no_action",
  note: string
) {
  const before = useHS.getState().bookings.find((b) => b.id === bookingId)
  if (!before?.dispute) return
  const refund = outcome === "refunded" && !before.refunded
  useHS.getState().resolveDispute(bookingId, outcome, note)
  if (refund) await addRefund(before)
  await notify(
    before.customerId,
    outcome === "refunded"
      ? "Your issue is resolved: refund on the way"
      : "Your issue is resolved",
    outcome === "refunded" ? `We refunded ${cad(before.total)}. ${note}` : note,
    `/jobs/${bookingId}`
  )
}

export async function cancelBooking(
  bookingId: string,
  reason: string,
  refund: boolean
) {
  const before = useHS.getState().bookings.find((b) => b.id === bookingId)
  if (!before) return
  useHS.getState().cancelBooking(bookingId, reason, refund)
  if (refund && !before.refunded) await addRefund(before)
  const text = `${reason}${refund ? ` Your ${cad(before.total)} deposit is refunded.` : ""}`
  await notify(
    before.customerId,
    "Your job was cancelled",
    text,
    `/jobs/${bookingId}`
  )
  await notify(
    proUserId(before.providerId),
    `Job #${bookingId} was cancelled`,
    reason,
    "/provider"
  )
}

export function setSuspended(userId: string, suspended: boolean) {
  const user = useAuth.getState().users.find((u) => u.id === userId)
  useAuth.getState().updateUser(userId, { suspended })
  // A suspended pro also disappears from search and their public profile.
  if (user?.providerId) useHS.getState().updateProvider(user.providerId, { suspended })
}
