"use client"

import { BellIcon, BriefcaseIcon, CreditCardIcon, UserIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { RoleGate } from "@/components/auth/role-gate"
import type { User } from "@/lib/auth"

const TABS = [
  { href: "/jobs", label: "My jobs", icon: BriefcaseIcon },
  { href: "/billing", label: "Billing", icon: CreditCardIcon },
  { href: "/notifications", label: "Notifications", icon: BellIcon },
  { href: "/account", label: "Account", icon: UserIcon },
]

/** Frame for every customer page: login guard, page title and the tab links between the four pages. */
export function AccountShell({
  title,
  description,
  action,
  children,
}: {
  title: string
  description: string
  action?: React.ReactNode
  children: (user: User) => React.ReactNode
}) {
  const pathname = usePathname()
  return (
    <RoleGate roles={["customer"]}>
      {(user) => (
        <div className="mx-auto w-full max-w-5xl px-5 pt-8 pb-24 sm:px-8">
          <nav
            aria-label="Your account"
            className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0"
          >
            <ul className="flex w-max gap-1 rounded-full bg-muted p-1">
              {TABS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={
                      pathname.startsWith(href) ? "page" : undefined
                    }
                    className="flex h-10 items-center gap-2 rounded-full px-4 text-sm text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-background aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <header className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-4xl font-light tracking-tight">{title}</h1>
              <p className="mt-2 text-muted-foreground">{description}</p>
            </div>
            {action}
          </header>
          <div className="mt-8">{children(user)}</div>
        </div>
      )}
    </RoleGate>
  )
}

/** Grey blocks shown while the saved data loads. */
export function ListSkeleton({
  rows = 3,
  label,
}: {
  rows?: number
  label: string
}) {
  return (
    <div className="space-y-3" aria-busy aria-label={label}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-24 animate-pulse rounded-3xl bg-muted" />
      ))}
    </div>
  )
}
