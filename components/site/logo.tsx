import { HouseIcon } from "lucide-react"
import Link from "next/link"

import { cn } from "@/lib/utils"

/** HomeHelp wordmark: a small blue house tile + the name. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 text-[1.05rem] font-semibold tracking-tight", className)} aria-label="HomeHelp Canada home">
      <span className="grid size-8 place-items-center rounded-xl bg-primary text-primary-foreground">
        <HouseIcon className="size-4" aria-hidden />
      </span>
      <span>
        HomeHelp<span className="font-normal text-muted-foreground"> Canada</span>
      </span>
    </Link>
  )
}
