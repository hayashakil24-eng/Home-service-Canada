"use client"

import { CheckIcon, PaletteIcon } from "lucide-react"
import { useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"

/** Brand preview for the client's approval. Saved only in this browser; customers always see the default. */
export const BRAND_KEY = "homehelp-brand"

const BRANDS = [
  {
    id: "green",
    name: "HomeHelp Green",
    note: "Home, safe, trusted",
    swatch: "oklch(0.47 0.09 162)",
  },
  {
    id: "red",
    name: "Maple Red",
    note: "Bold Canadian feel",
    swatch: "oklch(0.53 0.2 27)",
  },
  {
    id: "indigo",
    name: "Deep Indigo",
    note: "Premium and calm",
    swatch: "oklch(0.45 0.18 277)",
  },
  {
    id: "teal",
    name: "Ocean Teal",
    note: "Fresh and modern",
    swatch: "oklch(0.49 0.09 205)",
  },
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
    // Private mode: the preview still works for this page view.
  }
  window.dispatchEvent(new Event(BRAND_EVENT))
}

const BRAND_EVENT = "homehelp-brand-change"
const subscribe = (cb: () => void) => {
  window.addEventListener(BRAND_EVENT, cb)
  return () => window.removeEventListener(BRAND_EVENT, cb)
}
const readBrand = () => (document.documentElement.dataset.brand ?? "green") as BrandId
const serverBrand = (): BrandId => "green"

export function BrandPicker() {
  // Reads the brand the head script already applied, so the right card is selected.
  const current = useSyncExternalStore(subscribe, readBrand, serverBrand)

  return (
    <section
      className="rounded-xl border bg-card p-5"
      aria-labelledby="brand-title"
    >
      <div className="flex items-start gap-3">
        <PaletteIcon className="mt-0.5 size-5 text-primary" aria-hidden />
        <div>
          <h2 id="brand-title" className="font-heading text-lg font-semibold">
            Brand colour
          </h2>
          <p className="text-sm text-muted-foreground">
            Preview the whole site in each colour. Pick one and we’ll lock it
            in. Only visible in this browser.
          </p>
        </div>
      </div>
      <div
        className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        role="radiogroup"
        aria-label="Brand colour"
      >
        {BRANDS.map((b) => {
          const active = b.id === current
          return (
            <button
              key={b.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => applyBrand(b.id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                active ? "border-primary bg-accent" : "hover:bg-muted"
              )}
            >
              <span
                className="grid size-9 shrink-0 place-items-center rounded-lg"
                style={{ background: b.swatch }}
                aria-hidden
              >
                {active && <CheckIcon className="size-4 text-white" />}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{b.name}</span>
                <span className="block text-xs text-muted-foreground">
                  {b.note}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
