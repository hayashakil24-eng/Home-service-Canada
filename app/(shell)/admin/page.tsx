"use client"

import { RoleGate } from "@/components/auth/role-gate"

import { AdminPanel } from "./admin-panel"

export default function Page() {
  return <RoleGate roles={["admin"]}>{() => <AdminPanel />}</RoleGate>
}
