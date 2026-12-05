import { beforeEach, describe, expect, it } from "vitest"

import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/config/demo-accounts"

import { seedUsers } from "./auth"
import { useAuth } from "./auth-store"

const store = () => useAuth.getState()

beforeEach(() => useAuth.setState({ users: seedUsers(), sessionId: null }))

describe("auth store login", () => {
  it("signs the user in on the right password", () => {
    const r = store().login(
      DEMO_ACCOUNTS.customer.email,
      DEMO_PASSWORD,
      "public"
    )
    expect("user" in r).toBe(true)
    expect(store().sessionId).toBe("user" in r ? r.user.id : "")
  })
  it("stays signed out on a wrong password", () => {
    const r = store().login(
      DEMO_ACCOUNTS.customer.email,
      "wrong-pass",
      "public"
    )
    expect("error" in r).toBe(true)
    expect(store().sessionId).toBeNull()
  })
  it("logout clears the session", () => {
    store().login(DEMO_ACCOUNTS.customer.email, DEMO_PASSWORD, "public")
    store().logout()
    expect(store().sessionId).toBeNull()
  })
})

describe("auth store register", () => {
  it("adds a customer, signs them in, and the same details log in again", async () => {
    const user = await store().register({
      role: "customer",
      name: "Ava Singh",
      email: "ava@example.com",
      phone: "",
      postal: "k1p5j2",
      password: "longenough",
      agree: true,
    })
    expect(store().users).toContainEqual(user)
    expect(store().sessionId).toBe(user.id)
    expect(user.postal).toBe("K1P 5J2")

    store().logout()
    expect(
      "user" in store().login("AVA@example.com", "longenough", "public")
    ).toBe(true)
  })
})
