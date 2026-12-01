"use client"

import { PaletteIcon } from "lucide-react"
import { useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Brand colour dropdown, next to the light/dark toggle in both headers.
 * The choice is saved in this browser; app/layout.tsx re-applies it before paint.
 */
export const BRAND_KEY = "homehelp-brand"
const BRAND_EVENT = "homehelp-brand-change"

const BRANDS = [
  { id: "green", name: "HomeHelp Green", swatch: "oklch(0.47 0.09 162)" },
  { id: "red", name: "Maple Red", swatch: "oklch(0.53 0.2 27)" },
  { id: "indigo", name: "Deep Indigo", swatch: "oklch(0.45 0.18 277)" },
  { id: "teal", name: "Ocean Teal", swatch: "oklch(0.49 0.09 205)" },
] as const

type BrandId = (typeof BRANDS)[number]["id"]

function applyBrand(id: BrandId) {
  const root = document.documentElement
  if (id === "green") delete root.dataset.brand
  else root.dataset.brand = id
  try {
    if (id === "green") localStorage.removeItem(BRAND_KEY)
    else localStorage.setItem(BRAND_KEY, id)
  } catch {
    // Private mode: the colour still changes for this page view.
  }
  window.dispatchEvent(new Event(BRAND_EVENT))
}

const subscribe = (cb: () => void) => {
  window.addEventListener(BRAND_EVENT, cb)
  return () => window.removeEventListener(BRAND_EVENT, cb)
}
const readBrand = () =>
  (document.documentElement.dataset.brand ?? "green") as BrandId
const serverBrand = (): BrandId => "green"

export function BrandMenu() {
  const current = useSyncExternalStore(subscribe, readBrand, serverBrand)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Change brand colour"
          />
        }
      >
        <PaletteIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Brand colour</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={current}
            onValueChange={(value) => applyBrand(value as BrandId)}
          >
            {BRANDS.map((b) => (
              <DropdownMenuRadioItem
                key={b.id}
                value={b.id}
                className="gap-2.5 py-1.5"
              >
                <span
                  className="size-4 shrink-0 rounded-full ring-1 ring-foreground/10"
                  style={{ background: b.swatch }}
                  aria-hidden
                />
                {b.name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
