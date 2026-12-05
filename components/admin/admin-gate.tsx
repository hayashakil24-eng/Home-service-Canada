"use client"

import { RoleGate } from "@/components/auth/role-gate"

/** Wraps every /admin page: only admins get in. */
export function AdminGate({ children }: { children: React.ReactNode }) {
  return <RoleGate roles={["admin"]}>{() => children}</RoleGate>
}
