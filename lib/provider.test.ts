import { describe, expect, it } from "vitest"

import { type Booking, earningsSummary, freeSlots, openHours, PLATFORM_FEE, SEED_PROVIDERS } from "./hs-data"

const job = (id: string, status: Booking["status"], total: number): Booking => ({ id, providerId: "p1", customerName: "X", postal: "M5V 2T6", date: "2026-12-01", hour: 9, urgent: false, status, total })

describe("earnings", () => {
  const jobs = [job("a", "completed", 100), job("b", "completed", 200), job("c", "accepted", 50), job("d", "offered", 80), job("e", "declined", 90)]
  it("counts completed jobs after the platform fee, and accepted jobs as upcoming", () => {
    const e = earningsSummary("p1", jobs)
    expect(e.earned).toBe(300 * (1 - PLATFORM_FEE))
    expect(e.upcoming).toBe(50 * (1 - PLATFORM_FEE))
    expect(e.jobsDone).toBe(2)
  })
  it("takes payouts off the available balance and never goes below zero", () => {
    expect(earningsSummary("p1", jobs, [{ id: "x", amount: 100, to: "Bank", at: "" }]).available).toBe(170)
    expect(earningsSummary("p1", jobs, [{ id: "x", amount: 999, to: "Bank", at: "" }]).available).toBe(0)
  })
  it("ignores other pros' jobs", () => {
    expect(earningsSummary("p2", jobs).earned).toBe(0)
  })
})

describe("availability grid", () => {
  it("uses start–end when no slots were picked", () => {
    expect(openHours({ on: true, start: 9, end: 12 })).toEqual([9, 10, 11])
  })
  it("uses the picked slots, in order, and nothing on a day off", () => {
    expect(openHours({ on: true, start: 9, end: 17, slots: [14, 9, 11] })).toEqual([9, 11, 14])
    expect(openHours({ on: false, start: 9, end: 17, slots: [9] })).toEqual([])
  })
  it("only offers picked slots to customers", () => {
    const pro = { ...SEED_PROVIDERS[0], hours: { ...SEED_PROVIDERS[0].hours, mon: { on: true, start: 8, end: 18, slots: [10, 15] } } }
    const monday = new Date("2030-01-07T00:00:00") // a Monday in the future
    expect(freeSlots(pro, monday, [], new Date("2030-01-01T00:00:00"))).toEqual([10, 15])
  })
})

describe("document upload check", async () => {
  const { checkDocFile } = await import("./doc-file")
  it("accepts PDFs and photos under 10 MB", () => {
    expect(checkDocFile({ type: "application/pdf", size: 200_000 })).toBeNull()
    expect(checkDocFile({ type: "image/jpeg", size: 9_000_000 })).toBeNull()
  })
  it("rejects other types, empty files and big files", () => {
    expect(checkDocFile({ type: "application/zip", size: 1000 })).toMatch(/PDF/)
    expect(checkDocFile({ type: "image/png", size: 0 })).toMatch(/empty/)
    expect(checkDocFile({ type: "image/png", size: 11 * 1024 * 1024 })).toMatch(/10 MB/)
  })
})

describe("payout settings", async () => {
  const { toPayoutMethod, validatePayout } = await import("./payout")
  const bank = { type: "bank" as const, holder: "Liam Tremblay", transit: "12345", institution: "004", account: "1234567", card: "" }
  it("accepts a Canadian bank account and keeps only the last 4 digits", () => {
    expect(validatePayout(bank)).toEqual({})
    expect(toPayoutMethod(bank)).toEqual({ type: "bank", holder: "Liam Tremblay", last4: "4567" })
  })
  it("flags short bank numbers", () => {
    expect(Object.keys(validatePayout({ ...bank, transit: "123", institution: "4", account: "12" })).sort()).toEqual(["account", "institution", "transit"])
  })
  it("checks debit cards with Luhn", () => {
    expect(validatePayout({ ...bank, type: "card", card: "4242 4242 4242 4242" })).toEqual({})
    expect(validatePayout({ ...bank, type: "card", card: "4242 4242 4242 4241" }).card).toBeDefined()
  })
})

describe("document preview", async () => {
  const { fitSize, dataUrlToObjectUrl } = await import("./doc-file")
  it("shrinks big images to 1200px on the longest side", () => {
    expect(fitSize(4000, 3000)).toEqual({ width: 1200, height: 900 })
    expect(fitSize(1000, 3000)).toEqual({ width: 400, height: 1200 })
  })
  it("never makes small images bigger", () => {
    expect(fitSize(800, 600)).toEqual({ width: 800, height: 600 })
  })
  it("turns a data URL into a blob URL with the right type", async () => {
    const seen: Blob[] = []
    const orig = URL.createObjectURL
    URL.createObjectURL = (b: Blob) => (seen.push(b), "blob:x")
    expect(dataUrlToObjectUrl("data:application/pdf;base64," + btoa("%PDF-1"))).toBe("blob:x")
    URL.createObjectURL = orig
    expect(seen[0].type).toBe("application/pdf")
    expect(await seen[0].text()).toBe("%PDF-1")
  })
})
