import { describe, expect, it } from "vitest"

import { DEMO_PASSWORD } from "@/config/demo-accounts"

import { checkPasswordChange, seedUsers, validateAddress } from "./auth"
import { normalizePostal } from "./hs-data"

const emma = seedUsers()[0]

describe("postal code", () => {
  it("accepts Canadian codes with or without a space and formats them", () => {
    expect(normalizePostal("m5v2t6")).toBe("M5V 2T6")
    expect(normalizePostal(" K1P 5J2 ")).toBe("K1P 5J2")
  })
  it("rejects US zips and letters Canada never uses", () => {
    expect(normalizePostal("90210")).toBeNull()
    expect(normalizePostal("D5V 2T6")).toBeNull() // D is never a first letter
    expect(normalizePostal("M5V 2T")).toBeNull()
  })
})

describe("saved address", () => {
  const ok = { label: "Home", street: "12 King St W", city: "Toronto", province: "ON" as const, postal: "m5v 2t6" }
  it("passes a full Canadian address", () => {
    expect(validateAddress(ok)).toEqual({})
  })
  it("flags a bad postal code and empty fields", () => {
    const e = validateAddress({ ...ok, street: "", postal: "12345" })
    expect(Object.keys(e).sort()).toEqual(["postal", "street"])
  })
})

describe("change password", () => {
  it("needs the right current password", () => {
    expect(checkPasswordChange(emma, "wrong", "newpassword1", "newpassword1")?.field).toBe("current")
  })
  it("needs a long, new, matching password", () => {
    expect(checkPasswordChange(emma, DEMO_PASSWORD, "short", "short")?.field).toBe("next")
    expect(checkPasswordChange(emma, DEMO_PASSWORD, DEMO_PASSWORD, DEMO_PASSWORD)?.field).toBe("next")
    expect(checkPasswordChange(emma, DEMO_PASSWORD, "newpassword1", "newpassword2")?.field).toBe("confirm")
  })
  it("accepts a good change", () => {
    expect(checkPasswordChange(emma, DEMO_PASSWORD, "newpassword1", "newpassword1")).toBeNull()
  })
})
