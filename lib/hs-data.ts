// Mock data for the HomeHelp Canada demo. Replace with a real API later.

export type ServiceId = "plumbing" | "electrical" | "cleaning" | "handyman"
export type Verification = "pending" | "approved" | "rejected"
export type JobStatus = "pending" | "accepted" | "in_progress" | "completed" | "declined"
export type Day = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"
export type WorkingHours = Record<Day, { on: boolean; start: number; end: number }>

export interface Service {
  id: ServiceId
  name: string
  blurb: string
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
  hours: WorkingHours
}

export interface Booking {
  id: string
  providerId: string
  customerName: string
  postal: string
  date: string // YYYY-MM-DD
  hour: number // 24h start hour
  urgent: boolean
  status: JobStatus
  total: number
}

export const SERVICES: Service[] = [
  { id: "plumbing", name: "Plumbing", blurb: "Leaks, drains, water heaters" },
  { id: "electrical", name: "Electrical", blurb: "Outlets, lighting, panels" },
  { id: "cleaning", name: "Cleaning", blurb: "Regular & deep cleans" },
  { id: "handyman", name: "Handyman", blurb: "Repairs, mounting, assembly" },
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

const weekdays = (start: number, end: number, weekend = false): WorkingHours => ({
  mon: { on: true, start, end },
  tue: { on: true, start, end },
  wed: { on: true, start, end },
  thu: { on: true, start, end },
  fri: { on: true, start, end },
  sat: { on: weekend, start: 10, end: 16 },
  sun: { on: false, start: 10, end: 16 },
})

export const SEED_PROVIDERS: Provider[] = [
  { id: "p1", name: "Liam Tremblay", serviceId: "plumbing", hourlyRate: 95, rating: 4.9, reviewCount: 212, verification: "approved", city: "Toronto, ON", distanceKm: 2.1, jobsDone: 540, bio: "Licensed plumber with 12 years of residential experience. Same-day emergency calls welcome.", hours: weekdays(8, 18, true) },
  { id: "p2", name: "Priya Sharma", serviceId: "plumbing", hourlyRate: 85, rating: 4.7, reviewCount: 98, verification: "approved", city: "Mississauga, ON", distanceKm: 6.4, jobsDone: 210, bio: "Drain cleaning and fixture installs. Fully insured.", hours: weekdays(9, 17) },
  { id: "p3", name: "Noah Gagnon", serviceId: "plumbing", hourlyRate: 70, rating: 4.3, reviewCount: 31, verification: "pending", city: "Toronto, ON", distanceKm: 3.8, jobsDone: 45, bio: "Apprentice-level jobs at friendly rates.", hours: weekdays(10, 19, true) },
  { id: "p4", name: "Olivia Chen", serviceId: "electrical", hourlyRate: 110, rating: 4.9, reviewCount: 176, verification: "approved", city: "Vancouver, BC", distanceKm: 1.5, jobsDone: 430, bio: "Red Seal electrician. Panel upgrades, EV chargers, pot lights.", hours: weekdays(8, 17) },
  { id: "p5", name: "Ethan Roy", serviceId: "electrical", hourlyRate: 90, rating: 4.6, reviewCount: 64, verification: "approved", city: "Calgary, AB", distanceKm: 4.9, jobsDone: 150, bio: "Small electrical repairs and fixture installs.", hours: weekdays(9, 18, true) },
  { id: "p6", name: "Amara Okafor", serviceId: "cleaning", hourlyRate: 45, rating: 4.8, reviewCount: 320, verification: "approved", city: "Ottawa, ON", distanceKm: 2.7, jobsDone: 900, bio: "Eco-friendly products. Move-in / move-out deep cleans.", hours: weekdays(8, 20, true) },
  { id: "p7", name: "Sofia Martin", serviceId: "cleaning", hourlyRate: 38, rating: 4.5, reviewCount: 57, verification: "pending", city: "Montréal, QC", distanceKm: 5.2, jobsDone: 80, bio: "Weekly and bi-weekly home cleaning.", hours: weekdays(9, 17) },
  { id: "p8", name: "Jack Wilson", serviceId: "handyman", hourlyRate: 65, rating: 4.8, reviewCount: 143, verification: "approved", city: "Edmonton, AB", distanceKm: 3.3, jobsDone: 380, bio: "TV mounting, furniture assembly, drywall patches.", hours: weekdays(8, 18, true) },
  { id: "p9", name: "Mohammed Ali", serviceId: "handyman", hourlyRate: 55, rating: 4.4, reviewCount: 22, verification: "rejected", city: "Winnipeg, MB", distanceKm: 7.8, jobsDone: 30, bio: "General repairs and odd jobs.", hours: weekdays(9, 17) },
]

const day = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return toISODate(d)
}

export const SEED_BOOKINGS: Booking[] = [
  { id: "b1001", providerId: "p1", customerName: "Emma Brown", postal: "M5V 2T6", date: day(0), hour: 14, urgent: true, status: "pending", total: 118.75 },
  { id: "b1002", providerId: "p1", customerName: "Lucas Lee", postal: "M4C 1B5", date: day(1), hour: 10, urgent: false, status: "accepted", total: 95 },
  { id: "b1003", providerId: "p4", customerName: "Chloé Pelletier", postal: "V6B 1A1", date: day(2), hour: 9, urgent: false, status: "in_progress", total: 110 },
  { id: "b1004", providerId: "p6", customerName: "Ava Singh", postal: "K1P 5J2", date: day(-1), hour: 13, urgent: false, status: "completed", total: 45 },
  { id: "b1005", providerId: "p8", customerName: "Benjamin Wong", postal: "T5J 0N3", date: day(3), hour: 11, urgent: false, status: "pending", total: 65 },
]

/** Canadian postal code, e.g. "M5V 2T6" or "m5v2t6". First letter can't be D, F, I, O, Q, U, W, Z. */
const POSTAL_RE = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z] ?\d[ABCEGHJ-NPRSTV-Z]\d$/i

export function normalizePostal(input: string): string | null {
  const value = input.trim().toUpperCase().replace(/\s+/g, "")
  if (!POSTAL_RE.test(value)) return null
  return `${value.slice(0, 3)} ${value.slice(3)}`
}

export const URGENT_FEE = 0.25
export const TAX_RATE = 0.13 // HST (Ontario) shown as an example

export function toISODate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export const cad = (n: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(n)

export const formatHour = (h: number) => `${h % 12 === 0 ? 12 : h % 12}:00 ${h < 12 ? "AM" : "PM"}`

export const STATUS_LABEL: Record<JobStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  in_progress: "In progress",
  completed: "Completed",
  declined: "Declined",
}

export const NEXT_STATUS: Partial<Record<JobStatus, JobStatus>> = {
  accepted: "in_progress",
  in_progress: "completed",
}

const DAY_KEYS: Day[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]

/** Free 1-hour start times for a provider on a date: inside working hours, not booked, not in the past. */
export function freeSlots(p: Provider, date: Date, bookings: Booking[], now = new Date()): number[] {
  const wh = p.hours[DAY_KEYS[date.getDay()]]
  if (!wh.on) return []
  const iso = toISODate(date)
  const isToday = iso === toISODate(now)
  const taken = new Set(bookings.filter((b) => b.providerId === p.id && b.date === iso && b.status !== "declined").map((b) => b.hour))
  const slots: number[] = []
  for (let h = wh.start; h < wh.end; h++) {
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
