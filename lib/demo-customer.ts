// Demo data for Emma Brown (emma@homehelp.demo) so her /jobs, /billing and notifications aren't empty.
// Matches her bookings in SEED_BOOKINGS (lib/hs-data.ts). Mock only: Stripe + Supabase replace this.
import type { UserNotification } from "@/features/notifications/store"

import type { Address } from "./auth"
import type { Transaction } from "./billing-store"
import type { SavedCard } from "./card"

const EMMA = "u-customer"
const VISA = "Visa •••• 4242"

/** ISO time `offset` days from today at `hour`:`min`. */
function at(offset: number, hour: number, min = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(hour, min, 0, 0)
  return d.toISOString()
}

export const DEMO_ADDRESSES: Address[] = [
  {
    id: "a-home",
    label: "Home",
    street: "88 Blue Jays Way, Unit 1204",
    city: "Toronto",
    province: "ON",
    postal: "M5V 2T6",
  },
  {
    id: "a-office",
    label: "Office",
    street: "200 Bay St, Floor 12",
    city: "Toronto",
    province: "ON",
    postal: "M5J 2J2",
  },
]

export const demoCards = (): SavedCard[] => [
  {
    id: "c-emma-visa",
    userId: EMMA,
    brand: "visa",
    last4: "4242",
    expMonth: 8,
    expYear: 2029,
    country: "CA",
  },
  {
    id: "c-emma-mc",
    userId: EMMA,
    brand: "mastercard",
    last4: "5454",
    expMonth: 3,
    expYear: 2028,
    country: "CA",
  },
]

const tx = (
  id: string,
  bookingId: string,
  kind: Transaction["kind"],
  description: string,
  amount: number,
  when: string
): Transaction => ({
  id,
  userId: EMMA,
  bookingId,
  kind,
  description,
  amount,
  cardLabel: VISA,
  at: when,
})

/** Newest first, like the store keeps them. */
export const demoTransactions = (): Transaction[] =>
  [
    tx(
      "tmq3k7a",
      "b1001",
      "deposit",
      "Booking deposit · Liam Tremblay",
      118.75,
      at(0, 9, 12)
    ),
    tx(
      "tmp8w2d",
      "b1007",
      "deposit",
      "Booking deposit · Hannah Kowalski",
      45,
      at(-1, 18, 40)
    ),
    tx(
      "tmn4x9c",
      "b1006",
      "deposit",
      "Booking deposit · Daniel Okoro",
      98,
      at(-2, 20, 5)
    ),
    tx(
      "tmk2r6f",
      "b0905",
      "deposit",
      "Booking deposit · Liam Tremblay",
      95,
      at(-3, 13, 30)
    ),
    tx(
      "tmf7j3b",
      "b0809",
      "refund",
      "Refund · booking #b0809",
      70,
      at(-9, 10, 15)
    ),
    tx(
      "tme5h1v",
      "b0809",
      "deposit",
      "Booking deposit · Noah Gagnon",
      70,
      at(-10, 16, 0)
    ),
    tx(
      "tmg9t4n",
      "b0903",
      "deposit",
      "Booking deposit · Priya Sharma",
      85,
      at(-8, 11, 20)
    ),
  ].sort((a, b) => b.at.localeCompare(a.at))

const note = (
  id: string,
  title: string,
  body: string,
  href: string,
  category: string,
  when: string,
  read: boolean
): UserNotification => ({
  id,
  userId: EMMA,
  title,
  body,
  href,
  category,
  at: when,
  read,
})

export const demoNotifications = (): UserNotification[] => [
  note(
    "n-emma-5",
    "Your pro is on the way",
    "Hannah is heading to you now.",
    "/jobs/b1007",
    "job",
    at(0, 15, 35),
    false
  ),
  note(
    "n-emma-4",
    "Deposit paid, contact unlocked",
    "Liam got your job offer for today at 2:00 PM. We'll tell you when they accept.",
    "/jobs/b1001",
    "payment",
    at(0, 9, 12),
    false
  ),
  note(
    "n-emma-3",
    "Job completed",
    "Liam marked the job as done. Tell others how it went.",
    "/jobs/b0905",
    "job",
    at(-1, 11, 50),
    false
  ),
  note(
    "n-emma-2",
    "Offer accepted",
    "Daniel accepted your job. They'll head over at the booked time.",
    "/jobs/b1006",
    "job",
    at(-2, 21, 10),
    true
  ),
  note(
    "n-emma-1",
    "Refund sent",
    "Your $70.00 deposit for booking #b0809 is on its way back to Visa •••• 4242.",
    "/billing",
    "payment",
    at(-9, 10, 15),
    true
  ),
]
