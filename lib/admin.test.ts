import { describe, expect, it } from "vitest"

import { checkLogin, seedUsers } from "./auth"
import {
  type Booking,
  bookingsPerDay,
  depositFor,
  earningsSummary,
  platformSummary,
  SEED_PROVIDERS,
  toISODate,
} from "./hs-data"

const now = new Date(2026, 11, 5, 12) // 5 Dec 2026
const b = (over: Partial<Booking>): Booking => ({
  id: "b",
  providerId: "p1",
  customerName: "A",
  postal: "M5V 2T6",
  date: "2026-12-04",
  hour: 10,
  urgent: false,
  status: "completed",
  total: 100,
  ...over,
})

describe("platformSummary", () => {
  const bookings = [
    b({ id: "1", status: "completed", total: 200 }),
    b({
      id: "2",
      status: "completed",
      total: 100,
      dispute: { reason: "Quality of work", details: "x", at: "" },
    }),
    b({ id: "3", status: "declined", total: 50 }),
    b({ id: "4", status: "cancelled", total: 80 }),
    b({ id: "5", status: "offered", total: 90, date: "2026-11-01" }),
  ]

  it("counts money only from bookings that still stand", () => {
    const s = platformSummary(bookings, [], 0.1, now)
    expect(s.gmv).toBe(390) // 200 + 100 + 90, not the declined or cancelled ones
    expect(s.revenue).toBe(30) // 10% of the 300 completed
  })

  it("works out completion rate from closed jobs only", () => {
    expect(platformSummary(bookings, [], 0.1, now).completionRate).toBe(50) // 2 of 4 closed
    expect(
      platformSummary([b({ status: "offered" })], [], 0.1, now).completionRate
    ).toBeNull()
  })

  it("counts open disputes, this week's bookings and pros to verify", () => {
    const s = platformSummary(bookings, SEED_PROVIDERS, 0.1, now)
    expect(s.openDisputes).toBe(1)
    expect(s.bookingsThisWeek).toBe(4) // #5 is from November
    expect(s.prosToVerify).toBe(
      SEED_PROVIDERS.filter((p) => p.verification === "pending").length
    )
  })

  it("stops counting a dispute once it is resolved", () => {
    const done = b({
      dispute: {
        reason: "Quality of work",
        details: "x",
        at: "",
        resolution: { outcome: "no_action", note: "ok", at: "" },
      },
    })
    expect(platformSummary([done], [], 0.1, now).openDisputes).toBe(0)
  })

  it("uses the fee from settings", () => {
    expect(platformSummary(bookings, [], 0.15, now).revenue).toBe(45)
  })
})

describe("bookingsPerDay", () => {
  it("gives one bar per day, oldest first, ending today", () => {
    const days = bookingsPerDay(
      [
        b({ date: "2026-12-05" }),
        b({ date: "2026-12-05" }),
        b({ date: "2026-11-30" }),
      ],
      14,
      now
    )
    expect(days).toHaveLength(14)
    expect(days.at(-1)).toEqual({ date: toISODate(now), count: 2 })
    expect(days.find((d) => d.date === "2026-11-30")?.count).toBe(1)
  })
})

describe("settings flow into prices", () => {
  it("urgent fee changes the deposit", () => {
    expect(depositFor({ hourlyRate: 100 }, true, 0.25)).toBe(125)
    expect(depositFor({ hourlyRate: 100 }, true, 0.5)).toBe(150)
    expect(depositFor({ hourlyRate: 100 }, false, 0.5)).toBe(100)
  })
  it("platform fee changes what the pro earns", () => {
    expect(earningsSummary("p1", [b({ total: 100 })], [], 0.2).earned).toBe(80)
  })
})

describe("suspended accounts", () => {
  it("can't log in, but only after the right password", async () => {
    const users = seedUsers().map((u) =>
      u.role === "customer" ? { ...u, suspended: true } : u
    )
    const email = users.find((u) => u.role === "customer")!.email
    const ok = await Promise.resolve(
      checkLogin(users, email, "Demo1234!", "public")
    )
    expect("error" in ok && ok.error).toMatch(/suspended/)
    const wrong = await Promise.resolve(
      checkLogin(users, email, "nope", "public")
    )
    expect("error" in wrong && wrong.error).not.toMatch(/suspended/)
  })
})

describe("settings form check", async () => {
  const { checkPercent } = await import("@/components/admin/settings")
  it("accepts numbers in range and explains bad input", () => {
    expect(checkPercent("10", 0, 30)).toBeNull()
    expect(checkPercent("12.5", 0, 30)).toBeNull()
    expect(checkPercent("", 0, 30)).toBe("Enter a number.")
    expect(checkPercent("abc", 0, 30)).toBe("Enter a number.")
    expect(checkPercent("45", 0, 30)).toBe("Use a number from 0 to 30.")
    expect(checkPercent("-1", 0, 30)).toBe("Use a number from 0 to 30.")
  })
})
