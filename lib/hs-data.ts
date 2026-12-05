// Mock data for the HomeHelp Canada demo. Replace with a real API later.

export type ServiceId = "electrical" | "plumbing" | "cleaning" | "handyman" | "snow-removal"
export type Verification = "pending" | "approved" | "rejected"
export type JobStatus = "offered" | "accepted" | "on_the_way" | "in_progress" | "completed" | "declined" | "cancelled"
export type Day = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"
/** One day of a pro's week. `slots` (start hours the pro picked on the grid) wins over start–end when set. */
export type DayHours = { on: boolean; start: number; end: number; slots?: number[] }
export type WorkingHours = Record<Day, DayHours>

/** The hours a day is open for booking, in order. */
export const openHours = (d: DayHours): number[] =>
  !d.on ? [] : d.slots ? [...d.slots].sort((a, b) => a - b) : Array.from({ length: Math.max(0, d.end - d.start) }, (_, i) => d.start + i)

export type DocKind = "id" | "licence" | "insurance"
export type DocStatus = "pending" | "verified" | "rejected"

export interface ProviderDoc {
  kind: DocKind
  /** Mock: name, size and a small preview are kept in localStorage. Real files go to a private Supabase Storage bucket later. */
  fileName: string
  size: number
  status: DocStatus
  /** Why the admin rejected it, shown to the pro. */
  reason?: string
  uploadedAt: string
  /** Small copy of the file as a data URL (shrunk image, or a PDF under 1 MB) so the admin can look at it. Missing on demo seed docs. */
  previewUrl?: string
}

export const DOC_KINDS: { id: DocKind; label: string; hint: string }[] = [
  { id: "id", label: "Government ID", hint: "Driver's licence or passport" },
  { id: "licence", label: "Trade licence", hint: "Your provincial trade certificate" },
  { id: "insurance", label: "Liability insurance", hint: "Certificate of insurance" },
]

export interface Payout {
  id: string
  amount: number
  /** e.g. "Bank •••• 6789". */
  to: string
  at: string
}

export interface PayoutMethod {
  type: "bank" | "card"
  holder: string
  last4: string
}

export interface Service {
  id: ServiceId
  name: string
  blurb: string
  /** Longer text for the services page. */
  details: string
  /** Typical jobs, shown as chips. */
  jobs: string[]
  /** "From $X/hr" on cards: the lowest rate among approved pros is used when available. */
  fromRate: number
}

export interface Provider {
  id: string
  name: string
  serviceId: ServiceId
  hourlyRate: number
  rating: number
  reviewCount: number
  verification: Verification
  city: string
  distanceKm: number
  bio: string
  jobsDone: number
  /** The pro's account is suspended by an admin: hidden from search and their profile. */
  suspended?: boolean
  hours: WorkingHours
  /** Portrait number in public/avatars (generated, fictional people). */
  photo?: number
  yearsExp?: number
  /** Hidden on the site until the customer pays the booking deposit. */
  phone?: string
  email?: string
  /** Every service the pro offers. `serviceId` is the main one (shown on cards and used for search). */
  services?: ServiceId[]
  /** Name of the uploaded profile photo (mock; the file itself is not stored). */
  photoName?: string
  documents?: ProviderDoc[]
  payoutMethod?: PayoutMethod
  payouts?: Payout[]
}

export interface Review {
  id: string
  providerId: string
  author: string
  city: string
  rating: number
  text: string
  date: string // YYYY-MM-DD
  bookingId?: string
  /** Hidden by an admin (spam, abuse, wrong job). Hidden reviews never show on the public site. */
  hidden?: boolean
}

export interface Booking {
  id: string
  providerId: string
  customerName: string
  /** The customer account that booked (bookings made on the site). Only the demo customer's seed bookings have one. */
  customerId?: string
  postal: string
  date: string // YYYY-MM-DD
  hour: number // 24h start hour
  urgent: boolean
  status: JobStatus
  total: number
  /** Booking deposit (1 hour of the pro's rate). Once paid, the pro's contact is unlocked for this customer. */
  deposit?: number
  paid?: boolean
  createdAt?: string
  /** Set when the customer reports a problem with this job. */
  dispute?: Dispute
  /** Set when an admin cancels the job. */
  cancelReason?: string
  /** The deposit went back to the customer (admin cancel or dispute). */
  refunded?: boolean
  refundedAt?: string
}

export const DISPUTE_REASONS = ["Pro didn't show up", "Quality of work", "Price or billing", "Damage or safety", "Something else"] as const

export interface Dispute {
  reason: (typeof DISPUTE_REASONS)[number]
  details: string
  at: string
  /** Filled in when an admin closes the dispute. */
  resolution?: { outcome: "refunded" | "no_action"; note: string; at: string }
}

/** Platform settings the admin can change. */
export interface Settings {
  /** HomeHelp's share of each completed job (0.1 = 10%). */
  platformFee: number
  /** Extra charge for Same-Day Urgent (0.25 = 25%). */
  urgentFee: number
}

export const SERVICES: Service[] = [
  { id: "electrical", name: "Electrical", blurb: "Outlets, lighting, panels, EV chargers", fromRate: 90, details: "Licensed electricians for safe repairs and upgrades, from a dead outlet to a full panel swap.", jobs: ["Outlet & switch repair", "Pot lights", "Panel upgrade", "EV charger install"] },
  { id: "plumbing", name: "Plumbing", blurb: "Leaks, drains, water heaters", fromRate: 70, details: "Fast help for leaks and clogs, plus installs for fixtures and water heaters.", jobs: ["Leak repair", "Drain unclogging", "Water heater", "Fixture install"] },
  { id: "cleaning", name: "Cleaning", blurb: "Regular, deep and move-out cleans", fromRate: 38, details: "Thorough, eco-friendly cleaning for homes and condos. One-time or recurring.", jobs: ["Recurring clean", "Deep clean", "Move-in / move-out", "Post-renovation"] },
  { id: "handyman", name: "Handyman", blurb: "Repairs, mounting, assembly", fromRate: 55, details: "All the small jobs on your list, done properly in one visit.", jobs: ["TV mounting", "Furniture assembly", "Drywall patch", "Door & lock fixes"] },
  { id: "snow-removal", name: "Snow Removal", blurb: "Driveways, walkways, salting", fromRate: 45, details: "Reliable snow clearing after every storm, one-time or for the whole season.", jobs: ["Driveway clearing", "Walkway & steps", "Salting", "Seasonal contract"] },
]

export const DAYS: { id: Day; label: string }[] = [
  { id: "mon", label: "Monday" },
  { id: "tue", label: "Tuesday" },
  { id: "wed", label: "Wednesday" },
  { id: "thu", label: "Thursday" },
  { id: "fri", label: "Friday" },
  { id: "sat", label: "Saturday" },
  { id: "sun", label: "Sunday" },
]

export const weekdays = (start: number, end: number, weekend = false): WorkingHours => ({
  mon: { on: true, start, end },
  tue: { on: true, start, end },
  wed: { on: true, start, end },
  thu: { on: true, start, end },
  fri: { on: true, start, end },
  sat: { on: weekend, start: 10, end: 16 },
  sun: { on: false, start: 10, end: 16 },
})

export const SEED_PROVIDERS: Provider[] = [
  { id: "p1", name: "Liam Tremblay", serviceId: "plumbing", hourlyRate: 95, rating: 4.9, reviewCount: 212, verification: "approved", city: "Toronto, ON", distanceKm: 2.1, jobsDone: 540, bio: "Licensed plumber with 12 years of residential experience. Same-day emergency calls welcome.", photo: 3, yearsExp: 12, phone: "416-555-0188", email: "liam@tremblayplumbing.ca", hours: weekdays(8, 18, true),
    services: ["plumbing", "handyman"],
    documents: [
      { kind: "id", fileName: "drivers-licence.jpg", size: 812_000, status: "verified", uploadedAt: "2026-09-02T15:00:00.000Z" },
      { kind: "licence", fileName: "plumber-certificate-309A.pdf", size: 240_000, status: "verified", uploadedAt: "2026-09-02T15:05:00.000Z" },
      // Insurance left empty on purpose: the demo shows the upload card.
    ],
    payoutMethod: { type: "bank", holder: "Liam Tremblay", last4: "6789" },
    payouts: [{ id: "po1", amount: 171, to: "Bank •••• 6789", at: "2026-11-28T14:00:00.000Z" }],
  },
  { id: "p2", name: "Priya Sharma", serviceId: "plumbing", hourlyRate: 85, rating: 4.7, reviewCount: 98, verification: "approved", city: "Mississauga, ON", distanceKm: 6.4, jobsDone: 210, bio: "Drain cleaning and fixture installs. Fully insured.", photo: 4, yearsExp: 8, phone: "905-555-0123", email: "priya@sharmaplumbing.ca", hours: weekdays(9, 17) },
  { id: "p3", name: "Noah Gagnon", serviceId: "plumbing", hourlyRate: 70, rating: 4.3, reviewCount: 31, verification: "pending", city: "Toronto, ON", distanceKm: 3.8, jobsDone: 45, bio: "Apprentice-level jobs at friendly rates.", photo: 15, yearsExp: 2, phone: "416-555-0177", email: "noah.gagnon@mail.ca", hours: weekdays(10, 19, true),
    documents: [
      { kind: "id", fileName: "noah-passport.jpg", size: 1_204_000, status: "pending", uploadedAt: "2026-12-03T10:00:00.000Z" },
      { kind: "licence", fileName: "apprentice-card.png", size: 460_000, status: "pending", uploadedAt: "2026-12-03T10:02:00.000Z" },
    ],
  },
  { id: "p4", name: "Olivia Chen", serviceId: "electrical", hourlyRate: 110, rating: 4.9, reviewCount: 176, verification: "approved", city: "Vancouver, BC", distanceKm: 1.5, jobsDone: 430, bio: "Red Seal electrician. Panel upgrades, EV chargers, pot lights.", photo: 2, yearsExp: 14, phone: "604-555-0164", email: "olivia@chenelectric.ca", hours: weekdays(8, 17) },
  { id: "p5", name: "Ethan Roy", serviceId: "electrical", hourlyRate: 90, rating: 4.6, reviewCount: 64, verification: "approved", city: "Calgary, AB", distanceKm: 4.9, jobsDone: 150, bio: "Small electrical repairs and fixture installs.", photo: 12, yearsExp: 6, phone: "403-555-0119", email: "ethan@royelectric.ca", hours: weekdays(9, 18, true) },
  { id: "p6", name: "Amara Okafor", serviceId: "cleaning", hourlyRate: 45, rating: 4.8, reviewCount: 320, verification: "approved", city: "Ottawa, ON", distanceKm: 2.7, jobsDone: 900, bio: "Eco-friendly products. Move-in / move-out deep cleans.", photo: 7, yearsExp: 9, phone: "613-555-0135", email: "amara@freshnest.ca", hours: weekdays(8, 20, true) },
  { id: "p7", name: "Sofia Martin", serviceId: "cleaning", hourlyRate: 38, rating: 4.5, reviewCount: 57, verification: "pending", city: "Montréal, QC", distanceKm: 5.2, jobsDone: 80, bio: "Weekly and bi-weekly home cleaning.", photo: 17, yearsExp: 3, phone: "514-555-0108", email: "sofia.martin@mail.ca", hours: weekdays(9, 17) },
  { id: "p8", name: "Jack Wilson", serviceId: "handyman", hourlyRate: 65, rating: 4.8, reviewCount: 143, verification: "approved", city: "Edmonton, AB", distanceKm: 3.3, jobsDone: 380, bio: "TV mounting, furniture assembly, drywall patches.", photo: 18, yearsExp: 11, phone: "780-555-0192", email: "jack@wilsonfixit.ca", hours: weekdays(8, 18, true) },
  { id: "p10", name: "Daniel Okoro", serviceId: "electrical", hourlyRate: 98, rating: 4.8, reviewCount: 121, verification: "approved", city: "Toronto, ON", distanceKm: 3.2, jobsDone: 310, bio: "Master electrician. Knob-and-tube replacement, renovations and smart-home wiring. ESA permits handled for you.", photo: 20, yearsExp: 16, phone: "647-555-0170", email: "daniel@okoroelectric.ca", hours: weekdays(7, 17, true) },
  { id: "p11", name: "Marc-André Bouchard", serviceId: "snow-removal", hourlyRate: 50, rating: 4.7, reviewCount: 88, verification: "approved", city: "Montréal, QC", distanceKm: 4.1, jobsDone: 620, bio: "Snow clearing with a compact plough and salting. Out within 4 hours of every snowfall.", photo: 10, yearsExp: 9, phone: "514-555-0144", email: "marc@deneigementmab.ca", hours: weekdays(6, 20, true) },
  { id: "p12", name: "Hannah Kowalski", serviceId: "snow-removal", hourlyRate: 45, rating: 4.6, reviewCount: 41, verification: "approved", city: "Toronto, ON", distanceKm: 5.6, jobsDone: 190, bio: "Driveways, walkways and steps. Seasonal contracts available.", photo: 22, yearsExp: 5, phone: "416-555-0131", email: "hannah@clearpath.ca", hours: weekdays(6, 18, true) },
  { id: "p9", name: "Mohammed Ali", serviceId: "handyman", hourlyRate: 55, rating: 4.4, reviewCount: 22, verification: "rejected", city: "Winnipeg, MB", distanceKm: 7.8, jobsDone: 30, bio: "General repairs and odd jobs.", photo: 26, yearsExp: 4, phone: "204-555-0156", email: "m.ali@mail.ca", hours: weekdays(9, 17) },
]

const day = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return toISODate(d)
}

const EMMA = { customerId: "u-customer", customerName: "Emma Brown", postal: "M5V 2T6", paid: true } as const

export const SEED_BOOKINGS: Booking[] = [
  // Older jobs so the admin overview, payments and disputes have something to show.
  { id: "b0801", providerId: "p2", customerName: "Isabelle Fortin", postal: "H2X 1Y4", date: day(-12), hour: 9, urgent: false, status: "completed", total: 170, createdAt: day(-13) },
  { id: "b0802", providerId: "p6", customerName: "Ryan Murphy", postal: "K1P 5J2", date: day(-11), hour: 11, urgent: false, status: "completed", total: 90, createdAt: day(-12) },
  { id: "b0803", providerId: "p5", customerName: "Mei Tanaka", postal: "V5K 0A1", date: day(-10), hour: 14, urgent: false, status: "declined", total: 90, refunded: true, createdAt: day(-11) },
  { id: "b0804", providerId: "p4", customerName: "Noor Hassan", postal: "M5V 2T6", date: day(-8), hour: 10, urgent: true, status: "completed", total: 137.5, createdAt: day(-8) },
  { id: "b0805", providerId: "p7", customerName: "Jacob Clarke", postal: "T2P 1J9", date: day(-6), hour: 13, urgent: false, status: "cancelled", total: 38, refunded: true, cancelReason: "The customer asked to cancel.", createdAt: day(-7) },
  { id: "b0806", providerId: "p8", customerName: "Sara Nguyen", postal: "M4C 1B5", date: day(-5), hour: 15, urgent: false, status: "completed", total: 130, createdAt: day(-6),
    dispute: { reason: "Price or billing", details: "I was charged for 2 hours but the job took about 1 hour.", at: day(-4) } },
  { id: "b0807", providerId: "p6", customerName: "Ava Singh", postal: "K1P 5J2", date: day(-3), hour: 10, urgent: false, status: "completed", total: 90, createdAt: day(-4),
    dispute: { reason: "Quality of work", details: "The kitchen floor was left sticky and the oven wasn't cleaned.", at: day(-2) } },
  { id: "b0808", providerId: "p11", customerName: "Ethan Blake", postal: "H3B 2Y5", date: day(-2), hour: 7, urgent: true, status: "completed", total: 62.5, createdAt: day(-2) },
  { id: "b0901", providerId: "p1", customerName: "Grace Lin", postal: "M4W 1A8", date: day(-9), hour: 10, urgent: false, status: "completed", total: 190, createdAt: day(-10) },
  { id: "b0902", providerId: "p1", customerName: "Omar Haddad", postal: "M6G 2L7", date: day(-4), hour: 15, urgent: false, status: "completed", total: 285, createdAt: day(-5) },
  // Emma Brown = the demo customer (emma@homehelp.demo): one job in every status so her dashboard is full.
  { id: "b0809", providerId: "p3", ...EMMA, date: day(-8), hour: 11, urgent: false, status: "cancelled", total: 70, deposit: 70, refunded: true, refundedAt: day(-9), cancelReason: "The customer asked to cancel.", createdAt: day(-10) },
  { id: "b0903", providerId: "p2", ...EMMA, date: day(-6), hour: 9, urgent: false, status: "completed", total: 85, deposit: 85, createdAt: day(-8) },
  { id: "b0905", providerId: "p1", ...EMMA, date: day(-1), hour: 10, urgent: false, status: "completed", total: 95, deposit: 95, createdAt: day(-3) },
  { id: "b1001", providerId: "p1", ...EMMA, date: day(0), hour: 14, urgent: true, status: "offered", total: 118.75, deposit: 118.75, createdAt: day(0) },
  { id: "b1006", providerId: "p10", ...EMMA, date: day(2), hour: 10, urgent: false, status: "accepted", total: 98, deposit: 98, createdAt: day(-2) },
  { id: "b1007", providerId: "p12", ...EMMA, date: day(0), hour: 16, urgent: false, status: "on_the_way", total: 45, deposit: 45, createdAt: day(-1) },
  { id: "b1002", providerId: "p1", customerName: "Lucas Lee", postal: "M4C 1B5", date: day(1), hour: 10, urgent: false, status: "accepted", total: 95, createdAt: day(-1) },
  { id: "b1003", providerId: "p4", customerName: "Chloé Pelletier", postal: "V6B 1A1", date: day(2), hour: 9, urgent: false, status: "in_progress", total: 110, createdAt: day(-2) },
  { id: "b1004", providerId: "p6", customerName: "Ava Singh", postal: "K1P 5J2", date: day(-1), hour: 13, urgent: false, status: "completed", total: 45, createdAt: day(-3) },
  { id: "b1005", providerId: "p8", customerName: "Benjamin Wong", postal: "T5J 0N3", date: day(3), hour: 11, urgent: false, status: "offered", total: 65, createdAt: day(-1) },
]

/** Canadian postal code, e.g. "M5V 2T6" or "m5v2t6". First letter can't be D, F, I, O, Q, U, W, Z. */
const POSTAL_RE = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i

export function normalizePostal(input: string): string | null {
  const value = input.trim().toUpperCase().replace(/\s+/g, "")
  if (!POSTAL_RE.test(value)) return null
  return `${value.slice(0, 3)} ${value.slice(3)}`
}

export const URGENT_FEE = 0.25
export const DEFAULT_SETTINGS: Settings = { platformFee: 0.1, urgentFee: URGENT_FEE }
export const TAX_RATE = 0.13 // HST (Ontario) shown as an example

export function toISODate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export const cad = (n: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n)

export const formatHour = (h: number) => `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "AM" : "PM"}`

export const STATUS_LABEL: Record<JobStatus, string> = {
  offered: "Offered",
  accepted: "Accepted",
  on_the_way: "On the way",
  in_progress: "In progress",
  completed: "Completed",
  declined: "Declined",
  cancelled: "Cancelled",
}

export const NEXT_STATUS: Partial<Record<JobStatus, JobStatus>> = {
  accepted: "on_the_way",
  on_the_way: "in_progress",
  in_progress: "completed",
}

/** The customer's timeline, in order. "declined" is shown separately. */
export const JOB_STEPS: JobStatus[] = ["offered", "accepted", "on_the_way", "in_progress", "completed"]

export const isActiveJob = (s: JobStatus) => s !== "completed" && s !== "declined" && s !== "cancelled"

const DAY_KEYS: Day[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]

/** Free 1-hour start times for a provider on a date: inside working hours, not booked, not in the past. */
export function freeSlots(p: Provider, date: Date, bookings: Booking[], now = new Date()): number[] {
  const wh = p.hours[DAY_KEYS[date.getDay()]]
  if (!wh.on) return []
  const iso = toISODate(date)
  const isToday = iso === toISODate(now)
  const taken = new Set(bookings.filter((b) => b.providerId === p.id && b.date === iso && b.status !== "declined").map((b) => b.hour))
  const slots: number[] = []
  for (const h of openHours(wh)) {
    if (isToday && h <= now.getHours()) continue
    if (!taken.has(h)) slots.push(h)
  }
  return slots
}

export function nextDays(count = 7): Date[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() + i)
    return d
  })
}

/** "Today 2:00 PM", "Tomorrow 9:00 AM", "Thu 10:00 AM" or null if fully booked this week. */
export function nextAvailable(p: Provider, bookings: Booking[]): string | null {
  const days = nextDays()
  for (let i = 0; i < days.length; i++) {
    const slots = freeSlots(p, days[i], bookings)
    if (slots.length) {
      const label = i === 0 ? "Today" : i === 1 ? "Tomorrow" : days[i].toLocaleDateString("en-CA", { weekday: "short" })
      return `${label} ${formatHour(slots[0])}`
    }
  }
  return null
}

/** The pro's portrait (generated, fictional people bundled in public/avatars), or null to show initials. */
export const providerPhoto = (p: Pick<Provider, "photo">) =>
  p.photo ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/avatars/avatar-${String(p.photo).padStart(2, "0")}.webp` : null

export const serviceOf = (id: ServiceId) => SERVICES.find((s) => s.id === id)!

/** HomeHelp keeps this share of each completed job; the pro gets the rest. */
export const PLATFORM_FEE = DEFAULT_SETTINGS.platformFee

/**
 * A pro's money: `earned` = completed jobs after the platform fee, `upcoming` = accepted jobs not done yet,
 * `paidOut` = sent to the bank, `available` = earned but not paid out yet.
 */
export function earningsSummary(providerId: string, bookings: Booking[], payouts: Payout[] = [], fee = PLATFORM_FEE) {
  const mine = bookings.filter((b) => b.providerId === providerId)
  const net = (b: Booking) => Math.round(b.total * (1 - fee) * 100) / 100
  const sum = (list: number[]) => Math.round(list.reduce((a, n) => a + n, 0) * 100) / 100
  const earned = sum(mine.filter((b) => b.status === "completed").map(net))
  const upcoming = sum(mine.filter((b) => b.status === "accepted" || b.status === "on_the_way" || b.status === "in_progress").map(net))
  const paidOut = sum(payouts.map((p) => p.amount))
  return { earned, upcoming, paidOut, available: Math.max(0, sum([earned, -paidOut])), jobsDone: mine.filter((b) => b.status === "completed").length }
}

/** Booking deposit = one hour of the pro's rate (payment option A). */
export const depositFor = (p: Pick<Provider, "hourlyRate">, urgent = false, urgentFee = URGENT_FEE) => Math.round(p.hourlyRate * (urgent ? 1 + urgentFee : 1) * 100) / 100

const round2 = (n: number) => Math.round(n * 100) / 100

/**
 * Numbers for the admin overview. GMV = value of every booking that wasn't declined or cancelled;
 * revenue = HomeHelp's fee on completed jobs; completion rate = completed / (completed + declined + cancelled).
 */
export function platformSummary(bookings: Booking[], providers: Provider[], fee = PLATFORM_FEE, now = new Date()) {
  const live = bookings.filter((b) => b.status !== "declined" && b.status !== "cancelled")
  const completed = bookings.filter((b) => b.status === "completed")
  const closed = bookings.filter((b) => b.status === "completed" || b.status === "declined" || b.status === "cancelled")
  const weekAgo = toISODate(new Date(now.getTime() - 6 * 86_400_000))
  return {
    gmv: round2(live.reduce((n, b) => n + b.total, 0)),
    revenue: round2(completed.reduce((n, b) => n + b.total * fee, 0)),
    bookingsThisWeek: bookings.filter((b) => (b.createdAt?.slice(0, 10) ?? b.date) >= weekAgo).length,
    completionRate: closed.length ? Math.round((completed.length / closed.length) * 100) : null,
    openDisputes: bookings.filter((b) => b.dispute && !b.dispute.resolution).length,
    prosToVerify: providers.filter((p) => p.verification === "pending").length,
    docsToReview: providers.reduce((n, p) => n + (p.documents ?? []).filter((d) => d.status === "pending").length, 0),
  }
}

/** Bookings per day for the last `days` days (by booking date), oldest first, for the overview chart. */
export function bookingsPerDay(bookings: Booking[], days = 14, now = new Date()) {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() - (days - 1 - i))
    const iso = toISODate(d)
    return { date: iso, count: bookings.filter((b) => (b.createdAt?.slice(0, 10) ?? b.date) === iso).length }
  })
}

/** "416-555-0188" → "416-•••-••88": the shape is visible, the number is not. */
export const maskPhone = (phone?: string) => (phone ? `${phone.slice(0, 3)}-•••-••${phone.slice(-2)}` : "•••-•••-••••")
export const maskEmail = (email?: string) => (email ? `${email[0]}•••••@${"•".repeat(6)}.${email.split(".").pop()}` : "•••••@•••••")
