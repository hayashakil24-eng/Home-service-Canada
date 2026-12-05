"use client"

import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { create } from "zustand"
import { persist } from "zustand/middleware"

import { weekdays } from "./hs-data"
import { useHS } from "./hs-store"
import { buildUser, checkLogin, type RegisterInput, type Role, seedUsers, type User } from "./auth"

interface AuthState {
  users: User[]
  sessionId: string | null
  register: (input: RegisterInput) => Promise<User>
  login: (email: string, password: string, door: "public" | "admin") => { user: User } | { error: string }
  logout: () => void
  updateUser: (id: string, patch: Partial<User>) => void
}

/** Demo accounts + the signed-in user, saved in localStorage. Replace with Supabase Auth later. */
export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      users: seedUsers(),
      sessionId: null,
      register: async (input) => {
        let providerId: string | undefined
        if (input.role === "provider") {
          // Load saved providers first, so the new pro is not overwritten when the store rehydrates.
          if (!useHS.persist.hasHydrated()) await useHS.persist.rehydrate()
          providerId = `p${Date.now().toString(36)}`
          useHS.getState().addProvider({
            id: providerId,
            name: input.name.trim(),
            serviceId: input.serviceId || "handyman",
            hourlyRate: Number(input.hourlyRate),
            rating: 0,
            reviewCount: 0,
            verification: "pending",
            city: (input.city ?? "").trim(),
            distanceKm: 5,
            bio: "",
            jobsDone: 0,
            hours: weekdays(9, 17),
          })
        }
        const user = buildUser(input, `u${Date.now().toString(36)}`, providerId)
        set((s) => ({ users: [...s.users, user], sessionId: user.id }))
        return user
      },
      login: (email, password, door) => {
        const result = checkLogin(get().users, email, password, door)
        if ("user" in result) set({ sessionId: result.user.id })
        return result
      },
      logout: () => set({ sessionId: null }),
      updateUser: (id, patch) => set((s) => ({ users: s.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) })),
    }),
    {
      name: "homehelp-auth",
      version: 2,
      skipHydration: true,
      // v1 added sample accounts: keep everyone already saved, add the samples they don't have.
      // v2 gives the demo customer saved addresses (her seed account is refreshed once).
      migrate: (saved, version) => {
        const state = saved as Pick<AuthState, "users" | "sessionId">
        const seeds = seedUsers()
        const users = version < 2 ? state.users.map((u) => (u.id === "u-customer" ? (seeds.find((s) => s.id === u.id) ?? u) : u)) : state.users
        const have = new Set(users.map((u) => u.id))
        return { ...state, users: [...users, ...seeds.filter((u) => !have.has(u.id))] } as never
      },
    }
  )
)

/** The signed-in user. `ready` is false until the saved session is read (avoids a flash of "logged out"). */
export function useSession() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    void useAuth.persist.rehydrate()?.then(() => setReady(true))
  }, [])
  const found = useAuth((s) => s.users.find((u) => u.id === s.sessionId))
  // A suspended account counts as logged out everywhere.
  const user = found?.suspended ? undefined : found
  return { user: ready ? user : undefined, ready }
}

/** Sends visitors without the right role to the login page, then back here after they log in. */
export function useRequireRole(roles: Role[]) {
  const { user, ready } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const allowed = !!user && roles.includes(user.role)
  const loginPath = roles.includes("admin") ? "/admin/login" : "/login"
  useEffect(() => {
    if (ready && !allowed) router.replace(`${loginPath}?next=${encodeURIComponent(pathname)}`)
  }, [ready, allowed, router, pathname, loginPath])
  return { user, allowed: ready && allowed }
}
