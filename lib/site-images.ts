import "server-only"

import { existsSync } from "node:fs"
import { join } from "node:path"

/**
 * Photo slots for the public site. Drop a file into public/images/ with one of these names
 * (.webp, .jpg or .png) and it appears on the next reload. Missing files show a styled placeholder.
 * Every photo must be free for commercial use (Unsplash / Pexels licence); list it in docs/image-credits.md.
 */
export const PHOTO_SLOTS = {
  hero: "Big hero: a pro working in a bright, modern Canadian home (landscape, ≥2000px wide)",
  "service-electrical": "Electrician at a panel or installing a light (portrait 4:5)",
  "service-plumbing": "Plumber fixing a sink or pipe (portrait 4:5)",
  "service-cleaning": "Cleaner wiping a bright kitchen or living room (portrait 4:5)",
  "service-handyman": "Handyman with tools, mounting a shelf or TV (portrait 4:5)",
  "service-snow-removal": "Shovelling or ploughing a snowy driveway (portrait 4:5)",
  why: "Close-up of careful work: hands, tools, detail (portrait)",
  results: "Finished, bright, spotless kitchen or living room (wide landscape)",
  "become-a-pro": "Smiling tradesperson with van or tools (landscape)",
} as const

export type PhotoSlot = keyof typeof PHOTO_SLOTS

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

/** The public URL of a slot's photo, or null if the file isn't there yet. */
export function sitePhoto(slot: PhotoSlot): string | null {
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    if (existsSync(join(process.cwd(), "public/images", `${slot}.${ext}`))) return `${base}/images/${slot}.${ext}`
  }
  return null
}

/**
 * Optional scroll-driven hero clip (public/images/hero-scroll.mp4, 5–8 s, landscape, no sound, ≤ 8 MB).
 * Encode with a keyframe on every frame so scrubbing is smooth: see docs/image-credits.md.
 */
export function heroVideo(): string | null {
  return existsSync(join(process.cwd(), "public/images/hero-scroll.mp4")) ? `${base}/images/hero-scroll.mp4` : null
}
