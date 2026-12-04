import { DropletsIcon, HammerIcon, SnowflakeIcon, SparklesIcon, ZapIcon, type LucideIcon } from "lucide-react"

import type { ServiceId } from "@/lib/hs-data"

export const SERVICE_ICONS: Record<ServiceId, LucideIcon> = {
  electrical: ZapIcon,
  plumbing: DropletsIcon,
  cleaning: SparklesIcon,
  handyman: HammerIcon,
  "snow-removal": SnowflakeIcon,
}
