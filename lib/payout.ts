import { digitsOnly, luhn } from "./card"
import type { PayoutMethod } from "./hs-data"

export interface PayoutInput {
  type: "bank" | "card"
  holder: string
  transit: string
  institution: string
  account: string
  card: string
}

export type PayoutErrors = Partial<Record<keyof PayoutInput, string>>

/** Canadian bank: 5-digit transit, 3-digit institution, 7–12 digit account. Or a debit card (Luhn check). */
export function validatePayout(v: PayoutInput): PayoutErrors {
  const e: PayoutErrors = {}
  if (v.holder.trim().length < 2) e.holder = "Enter the name on the account."
  if (v.type === "bank") {
    if (!/^\d{5}$/.test(digitsOnly(v.transit))) e.transit = "Transit number has 5 digits."
    if (!/^\d{3}$/.test(digitsOnly(v.institution))) e.institution = "Institution number has 3 digits."
    if (!/^\d{7,12}$/.test(digitsOnly(v.account))) e.account = "Account number has 7 to 12 digits."
  } else {
    const n = digitsOnly(v.card)
    if (n.length < 13 || !luhn(n)) e.card = "Enter a valid debit card number."
  }
  return e
}

/** Keeps only what we may store: the type, the name and the last 4 digits. */
export function toPayoutMethod(v: PayoutInput): PayoutMethod {
  const digits = digitsOnly(v.type === "bank" ? v.account : v.card)
  return { type: v.type, holder: v.holder.trim(), last4: digits.slice(-4) }
}
