"use client"

import { useNotifications } from "@/features/notifications/store"

import type { JobStatus } from "./hs-data"
import { useHS } from "./hs-store"

const MESSAGE: Partial<Record<JobStatus, (pro: string) => { title: string; body: string }>> = {
  accepted: (pro) => ({ title: "Offer accepted", body: `${pro} accepted your job. They'll head over at the booked time.` }),
  declined: (pro) => ({ title: "Offer declined", body: `${pro} can't take this job. Your deposit will be refunded in full.` }),
  on_the_way: (pro) => ({ title: "Your pro is on the way", body: `${pro} is heading to you now.` }),
  in_progress: (pro) => ({ title: "Job started", body: `${pro} has started working.` }),
  completed: (pro) => ({ title: "Job completed", body: `${pro} marked the job as done. Tell others how it went.` }),
}

/** Moves a job to a new status and tells the customer (if the booking came from a site account). */
export async function changeJobStatus(bookingId: string, status: JobStatus) {
  const hs = useHS.getState()
  hs.setStatus(bookingId, status)
  const booking = hs.bookings.find((b) => b.id === bookingId)
  const pro = hs.providers.find((p) => p.id === booking?.providerId)
  const msg = MESSAGE[status]
  if (!booking?.customerId || !pro || !msg) return
  // Load saved notifications first, or the new one would overwrite them.
  if (!useNotifications.persist.hasHydrated()) await useNotifications.persist.rehydrate()
  useNotifications.getState().add({
    userId: booking.customerId,
    ...msg(pro.name.split(" ")[0]),
    href: `/jobs/${bookingId}`,
    category: "job",
  })
}
