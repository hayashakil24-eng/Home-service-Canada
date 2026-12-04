import { defineTheme } from "@/kit/customizer/settings"
import { LIBRARY_PRESETS } from "@/kit/theme/library"

/**
 * Chronicle's look, as the Kit customizer sees it. The default preset is the
 * slate and cobalt theme in app/globals.css, so its token lists are empty; the
 * Kit's library presets restyle every surface for anyone who wants another
 * world. `config/theme.test.ts` checks every preset against the Kit contract.
 */
export const THEME = defineTheme({
  defaults: {
    preset: "default",
    custom: null,
    radius: "0.875rem",
    font: "manrope",
    scale: "md",
    contentWidth: "full",
    sidebarVariant: "inset",
    sidebarCollapsible: "icon",
    layout: "sidebar",
    direction: "ltr",
  },
  presets: [
    {
      id: "default",
      name: "HomeHelp",
      swatches: ["oklch(0.45 0.14 255)", "oklch(0.23 0.045 258)", "oklch(0.99 0.004 240)", "oklch(0.87 0.15 92)"],
      radius: "0.875rem",
      light: {},
      dark: {},
    },
    ...LIBRARY_PRESETS,
  ],
  fonts: [
    { id: "manrope", label: "Manrope", variable: "var(--font-manrope)" },
    { id: "system", label: "System UI", variable: "ui-sans-serif, system-ui, sans-serif" },
  ],
})
