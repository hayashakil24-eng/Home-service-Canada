import { BRAND } from "@/config/brand"
import type { ShellConfig } from "@/kit/shell/types"

import { NAV, SECONDARY_NAV } from "./nav"

/** The shell around every dashboard page. The name and mark come from config/brand.ts. */
export const SITE: ShellConfig = {
  brand: { name: BRAND.name, logo: BRAND.mark },
  nav: NAV,
  secondary: SECONDARY_NAV,
  workspaces: [
    { id: "canada", name: BRAND.name, description: "Canada", logo: BRAND.mark },
  ],
  workspaceLabels: { group: "Workspaces", add: "Add workspace" },
  user: { name: "Liam Tremblay", email: "liam@example.com" },
}
