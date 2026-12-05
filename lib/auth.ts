// Mock accounts for the HomeHelp demo. Pure functions so they are easy to test.
// ⚠️ NOT real security: everything lives in the browser. Swap for Supabase Auth before launch.

import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/config/demo-accounts"
import { DEMO_ADDRESSES } from "@/lib/demo-customer"
import { normalizePostal, type ServiceId } from "@/lib/hs-data"

export type Role = "customer" | "provider" | "admin"

export interface User {
  id: string
  role: Role
  name: string
  email: string
  /** Mock hash so the plain password is not sitting in localStorage. Not a real password hash. */
  passwordHash: string
  phone?: string
  postal?: string
  providerId?: string
  createdAt: string
  /** Customer's saved home addresses (Canada only). */
  addresses?: Address[]
  notifyPrefs?: NotifyPrefs
  /** Blocked by an admin: can't log in until restored. */
  suspended?: boolean
}

export interface Address {
  id: string
  label: string
  street: string
  city: string
  province: Province
  postal: string
}

export const PROVINCES = ["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"] as const
export type Province = (typeof PROVINCES)[number]

/** Which updates also go out by email / text. In-app notifications are always on. */
export interface NotifyPrefs {
  jobEmail: boolean
  jobSms: boolean
  paymentEmail: boolean
  tipsEmail: boolean
}

export const DEFAULT_PREFS: NotifyPrefs = { jobEmail: true, jobSms: true, paymentEmail: true, tipsEmail: false }

export type AddressErrors = Partial<Record<keyof Address, string>>

export function validateAddress(a: Omit<Address, "id">): AddressErrors {
  const e: AddressErrors = {}
  if (a.label.trim().length < 2) e.label = "Give it a name, like Home."
  if (a.street.trim().length < 4) e.street = "Enter the street address."
  if (a.city.trim().length < 2) e.city = "Enter the city."
  if (!PROVINCES.includes(a.province)) e.province = "Pick a province."
  if (!normalizePostal(a.postal)) e.postal = "Enter a Canadian postal code like M5V 2T6."
  return e
}

/** Checks a password change. Returns an error message, or null when it is OK. */
export function checkPasswordChange(user: User, current: string, next: string, confirm: string): { field: "current" | "next" | "confirm"; error: string } | null {
  if (mockHash(current) !== user.passwordHash) return { field: "current", error: "Your current password is not right." }
  if (next.length < PASSWORD_MIN) return { field: "next", error: `Use at least ${PASSWORD_MIN} characters.` }
  if (next === current) return { field: "next", error: "Pick a password different from the current one." }
  if (next !== confirm) return { field: "confirm", error: "The two passwords don't match." }
  return null
}

export interface RegisterInput {
  role: "customer" | "provider"
  name: string
  email: string
  phone: string
  postal: string
  password: string
  agree: boolean
  // Pros only
  serviceId?: ServiceId | ""
  hourlyRate?: string
  city?: string
}

export type RegisterErrors = Partial<Record<keyof RegisterInput, string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PASSWORD_MIN = 8

/** FNV-1a, demo only. Real auth hashes on the server with bcrypt/argon2 (Supabase does this). */
export function mockHash(password: string): string {
  let h = 0x811c9dc5
  for (let i = 0; i < password.length; i++) {
    h ^= password.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return `mock$${(h >>> 0).toString(16)}`
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase()

/** Canadian phone: 10 digits (optional +1). Returns "416-555-0142" or null. */
export function normalizePhone(input: string): string | null {
  let d = input.replace(/\D/g, "")
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1)
  if (d.length !== 10) return null
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`
}

export function seedUsers(): User[] {
  const createdAt = "2026-01-01T00:00:00.000Z"
  const hash = mockHash(DEMO_PASSWORD)
  return [
    { id: "u-customer", role: "customer", ...DEMO_ACCOUNTS.customer, passwordHash: hash, createdAt, addresses: DEMO_ADDRESSES },
    { id: "u-provider", role: "provider", ...DEMO_ACCOUNTS.provider, passwordHash: hash, createdAt },
    { id: "u-admin", role: "admin", ...DEMO_ACCOUNTS.admin, passwordHash: hash, createdAt },
    // Sample accounts so the admin Users page isn't empty. Same demo password.
    ...SAMPLE_USERS.map((u) => ({ ...u, passwordHash: hash })),
  ]
}

const SAMPLE_USERS: Omit<User, "passwordHash">[] = [
  { id: "u-s1", role: "customer", name: "Sara Nguyen", email: "sara.nguyen@example.ca", postal: "M4C 1B5", createdAt: "2026-03-14T15:00:00.000Z" },
  { id: "u-s2", role: "customer", name: "Ava Singh", email: "ava.singh@example.ca", postal: "K1P 5J2", createdAt: "2026-05-02T15:00:00.000Z" },
  { id: "u-s3", role: "customer", name: "Isabelle Fortin", email: "i.fortin@example.ca", postal: "H2X 1Y4", createdAt: "2026-08-21T15:00:00.000Z" },
  { id: "u-s4", role: "customer", name: "Jacob Clarke", email: "jacob.clarke@example.ca", postal: "T2P 1J9", createdAt: "2026-10-09T15:00:00.000Z", suspended: true },
  { id: "u-s5", role: "provider", name: "Olivia Chen", email: "olivia.chen@example.ca", providerId: "p4", createdAt: "2026-02-11T15:00:00.000Z" },
  { id: "u-s6", role: "provider", name: "Amara Okafor", email: "amara.okafor@example.ca", providerId: "p6", createdAt: "2026-04-28T15:00:00.000Z" },
  { id: "u-s7", role: "provider", name: "Noah Gagnon", email: "noah.gagnon@example.ca", providerId: "p3", createdAt: "2026-11-30T15:00:00.000Z" },
]

/** Step 1 fields (shared by customers and pros). */
export function validateAccount(input: RegisterInput, users: User[]): RegisterErrors {
  const e: RegisterErrors = {}
  if (input.name.trim().length < 2) e.name = "Enter your full name."
  const email = normalizeEmail(input.email)
  if (!email) e.email = "Enter your email address."
  else if (!EMAIL_RE.test(email)) e.email = "Enter an email like you@example.com."
  else if (users.some((u) => u.email === email)) e.email = "An account with this email already exists. Log in instead."
  if (input.phone.trim() && !normalizePhone(input.phone)) e.phone = "Enter a 10-digit Canadian phone number."
  if (input.role === "customer" && !normalizePostal(input.postal)) e.postal = "Enter a Canadian postal code like M5V 2T6."
  if (input.password.length < PASSWORD_MIN) e.password = `Use at least ${PASSWORD_MIN} characters.`
  if (!input.agree) e.agree = "Please accept the Terms and Privacy Policy."
  return e
}

/** Step 2 fields (pros only). */
export function validateBusiness(input: RegisterInput): RegisterErrors {
  const e: RegisterErrors = {}
  if (!input.serviceId) e.serviceId = "Pick the service you offer."
  const rate = Number(input.hourlyRate)
  if (!input.hourlyRate || !Number.isFinite(rate) || rate < 20 || rate > 300) e.hourlyRate = "Enter an hourly rate between $20 and $300."
  if ((input.city ?? "").trim().length < 2) e.city = "Enter the city you work in."
  return e
}

export function buildUser(input: RegisterInput, id: string, providerId?: string): User {
  return {
    id,
    role: input.role,
    name: input.name.trim(),
    email: normalizeEmail(input.email),
    passwordHash: mockHash(input.password),
    phone: normalizePhone(input.phone) ?? undefined,
    postal: normalizePostal(input.postal) ?? undefined,
    providerId,
    createdAt: new Date().toISOString(),
  }
}

/**
 * Public login (customers + pros) and the private admin login are separate doors.
 * One vague error for every failure, so the form never reveals which emails exist.
 */
export function checkLogin(users: User[], email: string, password: string, door: "public" | "admin"): { user: User } | { error: string } {
  const error = "That email and password don't match. Try again."
  const user = users.find((u) => u.email === normalizeEmail(email))
  if (!user || user.passwordHash !== mockHash(password)) return { error }
  if ((door === "admin") !== (user.role === "admin")) return { error }
  // Only said after the right password, so it doesn't reveal which emails exist.
  if (user.suspended) return { error: "This account is suspended. Contact help@homehelp.example to sort it out." }
  return { user }
}

export function homeFor(role: Role): string {
  return role === "admin" ? "/admin" : role === "provider" ? "/provider" : "/jobs"
}

/** Only same-site paths are allowed after login (stops "open redirect" tricks like ?next=https://evil.com). */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null
  return next
}
