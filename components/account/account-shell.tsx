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
            className="-mx-5 flex overflow-x-auto px-5 after:w-5 after:shrink-0 after:content-[''] sm:mx-0 sm:px-0 sm:after:hidden"
          >
            <ul className="flex w-max gap-1 rounded-full bg-muted p-1">
              {TABS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={
                      pathname.startsWith(href) ? "page" : undefined
                    }
                    // Small phones: the tab bar scrolls sideways, so bring the current tab into view.
                    ref={
                      pathname.startsWith(href)
                        ? (el: HTMLAnchorElement | null) => {
                            const nav = el?.closest("nav")
                            if (!el || !nav) return
                            // Scroll only the tab bar (scrollIntoView would also scroll the page).
                            // Again after the web font loads, because it makes the tabs wider.
                            const show = () => {
                              const past = el.getBoundingClientRect().right - nav.getBoundingClientRect().right
                              if (past > 0) nav.scrollLeft += past + 20
                            }
                            show()
                            document.fonts?.ready.then(show)
                          }
                        : undefined
                    }
                    className="flex h-10 items-center gap-2 rounded-full px-3.5 text-sm whitespace-nowrap text-muted-foreground sm:px-4 transition-colors hover:text-foreground aria-[current=page]:bg-background aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
                  >
                    <Icon className="size-4 max-sm:hidden" aria-hidden />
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
