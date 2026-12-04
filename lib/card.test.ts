import { describe, expect, it } from "vitest"

import {
  cardBrand,
  cardLabel,
  formatCardNumber,
  formatExpiry,
  luhn,
  toSavedCard,
  validateCard,
} from "./card"

const now = new Date(2026, 11, 4) // Dec 2026
const good = {
  number: "4242 4242 4242 4242",
  expiry: "12 / 28",
  cvc: "123",
  country: "CA",
}

describe("luhn", () => {
  it("accepts real test numbers", () => {
    expect(luhn("4242424242424242")).toBe(true)
    expect(luhn("5555 5555 5555 4444")).toBe(true)
    expect(luhn("378282246310005")).toBe(true)
  })
  it("rejects a typo", () => {
    expect(luhn("4242424242424241")).toBe(false)
    expect(luhn("1234")).toBe(false)
  })
})

describe("cardBrand", () => {
  it("detects brands from the first digits", () => {
    expect(cardBrand("4242")).toBe("visa")
    expect(cardBrand("5555")).toBe("mastercard")
    expect(cardBrand("2223")).toBe("mastercard")
    expect(cardBrand("3782")).toBe("amex")
    expect(cardBrand("6011")).toBe("discover")
    expect(cardBrand("9999")).toBe("unknown")
  })
})

describe("formatting", () => {
  it("groups card digits", () => {
    expect(formatCardNumber("4242424242424242999")).toBe("4242 4242 4242 4242")
    expect(formatCardNumber("378282246310005")).toBe("3782 822463 10005")
  })
  it("formats expiry", () => {
    expect(formatExpiry("1228")).toBe("12 / 28")
    expect(formatExpiry("1")).toBe("1")
  })
})

describe("validateCard", () => {
  it("passes a good card", () => {
    expect(validateCard(good, now)).toEqual({})
  })
  it("flags bad number, past expiry, short CVC and missing country", () => {
    const e = validateCard(
      {
        number: "4242 4242 4242 4241",
        expiry: "11 / 26",
        cvc: "12",
        country: "",
      },
      now
    )
    expect(Object.keys(e).sort()).toEqual([
      "country",
      "cvc",
      "expiry",
      "number",
    ])
    expect(e.expiry).toBe("This card has expired.")
  })
  it("allows the current month", () => {
    expect(
      validateCard({ ...good, expiry: "12 / 26" }, now).expiry
    ).toBeUndefined()
  })
  it("needs 4 CVC digits for Amex", () => {
    expect(
      validateCard({ ...good, number: "378282246310005", cvc: "123" }, now).cvc
    ).toBeDefined()
  })
})

describe("toSavedCard", () => {
  it("keeps only brand, last 4 and expiry", () => {
    const c = toSavedCard(good, "c1", "u1")
    expect(c).toEqual({
      id: "c1",
      userId: "u1",
      brand: "visa",
      last4: "4242",
      expMonth: 12,
      expYear: 2028,
      country: "CA",
    })
    expect(JSON.stringify(c)).not.toContain("424242")
    expect(cardLabel(c)).toBe("Visa •••• 4242")
  })
})
