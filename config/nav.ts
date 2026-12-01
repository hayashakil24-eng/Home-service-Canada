import { BriefcaseIcon, GlobeIcon, ShieldCheckIcon } from "lucide-react"

import { ShadcnStoreMark } from "@/components/chronicle/shadcnstore-mark"
import { BRAND } from "@/config/brand"
import type { NavGroup, NavLink } from "@/kit/shell/types"
import type { LucideIcon } from "lucide-react"

/** One list drives the sidebar, ⌘K and the G shortcuts. */
export const NAV: NavGroup[] = [
  {
    label: "HomeHelp",
    items: [
      { title: "Provider dashboard", href: "/provider", icon: BriefcaseIcon, shortcut: "p" },
      { title: "Admin panel", href: "/admin", icon: ShieldCheckIcon, shortcut: "a" },
      { title: "Customer site", href: "/", icon: GlobeIcon, shortcut: "h" },
    ],
  },
]

export const SECONDARY_NAV: NavLink[] = [
  // The template credit (config/brand.ts, credits.show). A plain link, so it never gets a G shortcut.
  ...(BRAND.credits.show ? [{ title: `Built with ${BRAND.credits.by}`, href: BRAND.credits.href, icon: ShadcnStoreMark as unknown as LucideIcon }] : []),
]
