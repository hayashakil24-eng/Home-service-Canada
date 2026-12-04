import { describe, expect, it } from "vitest"

import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/config/demo-accounts"

import { buildUser, checkLogin, homeFor, mockHash, normalizePhone, type RegisterInput, safeNext, seedUsers, validateAccount, validateBusiness } from "./auth"

const users = seedUsers()
const base: RegisterInput = { role: "customer", name: "Ava Singh", email: "Ava@Example.com ", phone: "", postal: "k1p5j2", password: "longenough", agree: true }

describe("login", () => {
  it("lets demo customers and pros in through the public door", () => {
    const r = checkLogin(users, DEMO_ACCOUNTS.customer.email, DEMO_PASSWORD, "public")
    expect("user" in r && r.user.role).toBe("customer")
    expect("user" in checkLogin(users, " LIAM@homehelp.demo ", DEMO_PASSWORD, "public")).toBe(true)
  })
  it("gives one vague error for a wrong password or unknown email", () => {
    const a = checkLogin(users, DEMO_ACCOUNTS.customer.email, "wrong-pass", "public")
    const b = checkLogin(users, "nobody@x.com", DEMO_PASSWORD, "public")
    expect(a).toEqual(b)
    expect("error" in a).toBe(true)
  })
  it("keeps the admin and public doors apart", () => {
    expect("error" in checkLogin(users, DEMO_ACCOUNTS.admin.email, DEMO_PASSWORD, "public")).toBe(true)
    expect("error" in checkLogin(users, DEMO_ACCOUNTS.customer.email, DEMO_PASSWORD, "admin")).toBe(true)
    expect("user" in checkLogin(users, DEMO_ACCOUNTS.admin.email, DEMO_PASSWORD, "admin")).toBe(true)
  })
  it("sends each role to its home", () => {
    expect([homeFor("customer"), homeFor("provider"), homeFor("admin")]).toEqual(["/jobs", "/provider", "/admin"])
  })
})

describe("register", () => {
  it("accepts a valid customer and normalizes email + postal", () => {
    expect(validateAccount(base, users)).toEqual({})
    const u = buildUser(base, "u1")
    expect(u.email).toBe("ava@example.com")
    expect(u.postal).toBe("K1P 5J2")
    expect(u.passwordHash).toBe(mockHash("longenough"))
    expect(JSON.stringify(u)).not.toContain("longenough")
  })
  it("flags each bad field", () => {
    const e = validateAccount({ ...base, name: "", email: DEMO_ACCOUNTS.customer.email, phone: "123", postal: "12345", password: "short", agree: false }, users)
    expect(Object.keys(e).sort()).toEqual(["agree", "email", "name", "password", "phone", "postal"])
  })
  it("doesn't need a postal code from pros, but checks their business step", () => {
    expect(validateAccount({ ...base, role: "provider", postal: "" }, users)).toEqual({})
    expect(Object.keys(validateBusiness({ ...base, role: "provider", serviceId: "", hourlyRate: "5", city: "" })).sort()).toEqual(["city", "hourlyRate", "serviceId"])
    expect(validateBusiness({ ...base, role: "provider", serviceId: "electrical", hourlyRate: "90", city: "Toronto" })).toEqual({})
  })
  it("reads Canadian phone numbers", () => {
    expect(normalizePhone("(416) 555-0142")).toBe("416-555-0142")
    expect(normalizePhone("+1 416 555 0142")).toBe("416-555-0142")
    expect(normalizePhone("555-0142")).toBeNull()
  })
})

describe("safeNext", () => {
  it("only allows same-site paths", () => {
    expect(safeNext("/providers/p1")).toBe("/providers/p1")
    expect(safeNext("https://evil.com")).toBeNull()
    expect(safeNext("//evil.com")).toBeNull()
    expect(safeNext(null)).toBeNull()
  })
})
