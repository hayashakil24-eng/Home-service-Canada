// Card checks for the MOCK payment form. Pure functions so they are easy to test.
// ⚠️ Demo only: a real app sends the card to Stripe Elements and never touches the number.

export type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "unknown"

export const BRAND_LABEL: Record<CardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "Amex",
  discover: "Discover",
  unknown: "Card",
}

/** Stripe's well-known "declined" test number, so the demo can show the error state. */
export const DECLINE_TEST_CARD = "4000000000000002"

export const digitsOnly = (s: string) => s.replace(/\D/g, "")

/** Luhn checksum: catches most typos in a card number. */
export function luhn(number: string): boolean {
  const d = digitsOnly(number)
  if (d.length < 12) return false
  let sum = 0
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i])
    if (i % 2 === 1) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
  }
  return sum % 10 === 0
}

/** Brand from the first digits (IIN ranges). */
export function cardBrand(number: string): CardBrand {
  const d = digitsOnly(number)
  if (/^4/.test(d)) return "visa"
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(d)) return "mastercard"
  if (/^3[47]/.test(d)) return "amex"
  if (/^(6011|65|64[4-9])/.test(d)) return "discover"
  return "unknown"
}

const cardLength = (b: CardBrand) => (b === "amex" ? 15 : 16)
const cvcLength = (b: CardBrand) => (b === "amex" ? 4 : 3)

/** "4242424242424242" → "4242 4242 4242 4242" (Amex: 4-6-5). */
export function formatCardNumber(input: string): string {
  const brand = cardBrand(input)
  const d = digitsOnly(input).slice(0, cardLength(brand))
  if (brand === "amex")
    return [d.slice(0, 4), d.slice(4, 10), d.slice(10)]
      .filter(Boolean)
      .join(" ")
  return d.replace(/(\d{4})(?=\d)/g, "$1 ")
}

/** "1228" → "12 / 28" while typing. */
export function formatExpiry(input: string): string {
  const d = digitsOnly(input).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d
}

export interface CardInput {
  number: string
  expiry: string // "MM / YY"
  cvc: string
  country: string
}

export type CardErrors = Partial<Record<keyof CardInput, string>>

export function validateCard(input: CardInput, now = new Date()): CardErrors {
  const e: CardErrors = {}
  const brand = cardBrand(input.number)
  const num = digitsOnly(input.number)
  if (!num) e.number = "Enter your card number."
  else if (
    brand === "unknown" ||
    num.length !== cardLength(brand) ||
    !luhn(num)
  )
    e.number = "This card number isn't valid. Check it and try again."

  const exp = digitsOnly(input.expiry)
  const month = Number(exp.slice(0, 2))
  const year = 2000 + Number(exp.slice(2, 4))
  if (exp.length !== 4 || month < 1 || month > 12)
    e.expiry = "Enter the expiry date as MM / YY."
  else if (
    year < now.getFullYear() ||
    (year === now.getFullYear() && month < now.getMonth() + 1)
  )
    e.expiry = "This card has expired."

  if (digitsOnly(input.cvc).length !== cvcLength(brand))
    e.cvc = `Enter the ${cvcLength(brand)}-digit security code.`
  if (!input.country) e.country = "Pick your country."
  return e
}

/** The only card details we ever keep: brand, last 4 and expiry. Never the full number or CVC. */
export interface SavedCard {
  id: string
  userId: string
  brand: CardBrand
  last4: string
  expMonth: number
  expYear: number
  country: string
}

export function toSavedCard(
  input: CardInput,
  id: string,
  userId: string
): SavedCard {
  const exp = digitsOnly(input.expiry)
  const num = digitsOnly(input.number)
  return {
    id,
    userId,
    brand: cardBrand(num),
    last4: num.slice(-4),
    expMonth: Number(exp.slice(0, 2)),
    expYear: 2000 + Number(exp.slice(2, 4)),
    country: input.country,
  }
}

export const cardLabel = (c: Pick<SavedCard, "brand" | "last4">) =>
  `${BRAND_LABEL[c.brand]} •••• ${c.last4}`
