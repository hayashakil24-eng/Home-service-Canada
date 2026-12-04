"use client"

import { Spinner } from "@/components/ui/spinner"
import type { Role, User } from "@/lib/auth"
import { useRequireRole } from "@/lib/auth-store"

/** Shows its children only to signed-in users with one of `roles`; everyone else goes to the login page. */
export function RoleGate({ roles, children }: { roles: Role[]; children: (user: User) => React.ReactNode }) {
  const { user, allowed } = useRequireRole(roles)
  if (!allowed || !user)
    return (
      <div className="grid min-h-[50dvh] place-items-center text-sm text-muted-foreground" role="status">
        <span className="flex items-center gap-2"><Spinner /> Checking your account…</span>
      </div>
    )
  return <>{children(user)}</>
}
