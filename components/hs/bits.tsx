"use client"

import {
  BadgeCheckIcon,
  ClockIcon,
  ShieldAlertIcon,
  StarIcon,
  ZapIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { STATUS_LABEL, type JobStatus, type Verification } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

/** The trust badge. Green shield + tooltip that says exactly what was checked. */
export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-xs font-semibold text-success ring-1 ring-success/25",
              className
            )}
          />
        }
      >
        <BadgeCheckIcon className="size-3.5" aria-hidden />
        Verified
      </TooltipTrigger>
      <TooltipContent>
        Government ID, trade licence and insurance checked by HomeHelp
      </TooltipContent>
    </Tooltip>
  )
}

/** Admin view of a provider's verification state: each one looks different, not just a different word. */
export function VerificationBadge({ value }: { value: Verification }) {
  if (value === "approved") return <VerifiedBadge />
  if (value === "pending")
    return (
      <Badge
        variant="outline"
        className="border-warning/50 text-warning-foreground dark:text-warning"
      >
        <ClockIcon aria-hidden /> Pending review
      </Badge>
    )
  return (
    <Badge variant="destructive">
      <ShieldAlertIcon aria-hidden /> Rejected
    </Badge>
  )
}

export function Stars({ rating, count }: { rating: number; count?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <StarIcon className="size-4 fill-rating text-rating" aria-hidden />
      <span className="font-semibold text-foreground">{rating.toFixed(1)}</span>
      {count !== undefined && (
        <span className="text-muted-foreground">({count} reviews)</span>
      )}
    </span>
  )
}

const STATUS_STYLE: Record<JobStatus, string> = {
  offered: "bg-warning/15 text-warning-foreground dark:text-warning",
  accepted: "bg-info/12 text-info",
  on_the_way: "bg-info/12 text-info",
  in_progress: "bg-primary/12 text-primary",
  completed: "bg-success/12 text-success",
  declined: "bg-destructive/10 text-destructive",
  cancelled: "bg-muted text-muted-foreground",
}

export function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <Badge className={cn("font-semibold", STATUS_STYLE[status])}>
      {STATUS_LABEL[status]}
    </Badge>
  )
}

export function UrgentBadge() {
  return (
    <Badge className="bg-urgent/12 font-semibold text-urgent">
      <ZapIcon aria-hidden /> Same-day
    </Badge>
  )
}

export function Initials({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const letters = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
  return (
    <div
      aria-hidden
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-full bg-accent font-semibold text-accent-foreground",
        className
      )}
    >
      {letters}
    </div>
  )
}
