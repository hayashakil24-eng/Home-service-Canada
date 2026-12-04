import { CalendarClockIcon, FileCheckIcon, GlobeIcon, InboxIcon, ShieldCheckIcon, UserRoundIcon, WalletIcon } from "lucide-react"

import { ShadcnStoreMark } from "@/components/chronicle/shadcnstore-mark"
import { BRAND } from "@/config/brand"
import type { NavGroup, NavLink } from "@/kit/shell/types"
import type { LucideIcon } from "lucide-react"

/** Each role gets its own sidebar. One list drives the sidebar, ⌘K and the G shortcuts. */
export const PROVIDER_NAV: NavGroup[] = [
  {
    label: "Your business",
    items: [
      { title: "Job offers", href: "/provider", icon: InboxIcon, shortcut: "j" },
      { title: "Profile & rates", href: "/provider/profile", icon: UserRoundIcon, shortcut: "p" },
      { title: "Availability", href: "/provider/availability", icon: CalendarClockIcon, shortcut: "v" },
      { title: "Documents", href: "/provider/documents", icon: FileCheckIcon, shortcut: "d" },
      { title: "Earnings", href: "/provider/earnings", icon: WalletIcon, shortcut: "e" },
    ],
  },
  { label: "HomeHelp", items: [{ title: "Customer site", href: "/", icon: GlobeIcon, shortcut: "h" }] },
]

export const ADMIN_NAV: NavGroup[] = [
  {
    label: "HomeHelp",
    items: [
      { title: "Admin panel", href: "/admin", icon: ShieldCheckIcon, shortcut: "a" },
      { title: "Customer site", href: "/", icon: GlobeIcon, shortcut: "h" },
    ],
  },
]

export const navFor = (role: string | undefined): NavGroup[] => (role === "admin" ? ADMIN_NAV : PROVIDER_NAV)

/** Default before the user is known. */
export const NAV = PROVIDER_NAV

export const SECONDARY_NAV: NavLink[] = [
  // The template credit (config/brand.ts, credits.show). A plain link, so it never gets a G shortcut.
  ...(BRAND.credits.show ? [{ title: `Built with ${BRAND.credits.by}`, href: BRAND.credits.href, icon: ShadcnStoreMark as unknown as LucideIcon }] : []),
]
