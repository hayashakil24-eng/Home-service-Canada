"use client"

import {
  BriefcaseIcon,
  CalendarCheckIcon,
  KeyboardIcon,
  MoonIcon,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useCallback, useMemo } from "react"

import { navFor, SECONDARY_NAV } from "@/config/nav"
import type { NavLink } from "@/kit/shell/types"
import { SITE } from "@/config/site"
import {
  CommandMenuProvider,
  type CommandAction,
  type CommandSearchResult,
} from "@/kit/command/command-menu"
import { BrandMenu } from "@/components/hs/brand-picker"
import { AppShell } from "@/kit/shell/app-shell"
import { ShortcutsProvider, useShortcutsHelp } from "@/kit/shortcuts/shortcuts"
import { formatHour, SERVICES } from "@/lib/hs-data"
import { useShallow } from "zustand/react/shallow"

import { useHS } from "@/lib/hs-store"
import { useSession } from "@/lib/auth-store"

/**
 * The dashboard frame (sidebar, ⌘K, G shortcuts) for the Provider dashboard
 * and Admin panel. ⌘K searches providers and bookings from the demo store.
 */

function Commands({ links, children }: { links: NavLink[]; children: React.ReactNode }) {
  const { resolvedTheme, setTheme } = useTheme()
  const help = useShortcutsHelp()

  const actions = useMemo<CommandAction[]>(
    () => [
      {
        id: "theme",
        title:
          resolvedTheme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode",
        icon: MoonIcon,
        shortcut: "D",
        group: "Preferences",
        run: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
      {
        id: "shortcuts",
        title: "Keyboard shortcuts",
        icon: KeyboardIcon,
        shortcut: "?",
        group: "Preferences",
        run: () => help?.openHelp(),
      },
    ],
    [help, resolvedTheme, setTheme]
  )

  const search = useCallback(
    async (text: string): Promise<CommandSearchResult[]> => {
      const q = text.trim().toLowerCase()
      if (!q) return []
      const { providers, bookings } = useHS.getState()
      const nameOf = (id: string) =>
        providers.find((p) => p.id === id)?.name ?? ""
      const pros: CommandSearchResult[] = providers
        .filter((p) =>
          `${p.name} ${p.city} ${p.serviceId}`.toLowerCase().includes(q)
        )
        .slice(0, 6)
        .map((p) => ({
          id: p.id,
          title: p.name,
          subtitle: `${SERVICES.find((s) => s.id === p.serviceId)?.name} · ${p.city}`,
          href: `/providers/${p.id}`,
          group: "Providers",
          icon: BriefcaseIcon,
        }))
      const jobs: CommandSearchResult[] = bookings
        .filter((b) =>
          `${b.id} ${b.customerName} ${b.postal} ${nameOf(b.providerId)}`
            .toLowerCase()
            .includes(q)
        )
        .slice(0, 6)
        .map((b) => ({
          id: b.id,
          title: `#${b.id} · ${b.customerName}`,
          subtitle: `${nameOf(b.providerId)} · ${b.date} ${formatHour(b.hour)}`,
          href: "/admin/bookings",
          group: "Bookings",
          icon: CalendarCheckIcon,
        }))
      return [...pros, ...jobs]
    },
    []
  )

  return (
    <CommandMenuProvider
      links={links}
      actions={actions}
      search={search}
      description="Search providers and bookings, or jump to a page."
    >
      {children}
    </CommandMenuProvider>
  )
}


const NO_BADGES = {}

export function ChronicleShell({ children }: { children: React.ReactNode }) {
  const { user } = useSession()
  const nav = navFor(user?.role)
  const links = useMemo(() => [...nav.flatMap((group) => group.items), ...SECONDARY_NAV], [nav])
  // Sidebar counts for the admin's to-do pages.
  const badges = useHS(
    useShallow((s) =>
      user?.role === "admin"
        ? {
            disputes: s.bookings.filter((b) => b.dispute && !b.dispute.resolution).length,
            providers: s.providers.filter((p) => p.verification === "pending").length,
            documents: s.providers.reduce((n, p) => n + (p.documents ?? []).filter((d) => d.status === "pending").length, 0),
          }
        : NO_BADGES
    )
  )
  const config = useMemo(() => ({ ...SITE, nav, ...(user ? { user: { name: user.name, email: user.email } } : {}) }), [user, nav])
  return (
    <ShortcutsProvider
      links={links}
      extra={[
        { keys: ["⌘", "K"], label: "Search and actions" },
        { keys: ["⌘", "B"], label: "Collapse or expand the sidebar" },
        { keys: ["D"], label: "Toggle dark mode" },
        { keys: ["?"], label: "Show these shortcuts" },
      ]}
    >
      <Commands links={links}>
        <AppShell config={config} badges={badges} actions={<BrandMenu />}>{children}</AppShell>
      </Commands>
    </ShortcutsProvider>
  )
}
