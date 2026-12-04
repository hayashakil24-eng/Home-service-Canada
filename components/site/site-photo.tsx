import { ImageIcon, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * A photo, or (until the real photo is added) a calm sky-blue placeholder with an icon,
 * so layouts look finished either way. `src` comes from sitePhoto() on the server.
 */
export function SitePhoto({
  src,
  alt,
  icon: Icon = ImageIcon,
  className,
  priority,
  zoom,
  bare,
}: {
  src: string | null
  alt: string
  icon?: LucideIcon
  className?: string
  priority?: boolean
  /** Slow "Ken Burns" zoom, used on the hero. */
  zoom?: boolean
  /** Placeholder without the centre icon (for backgrounds under text). */
  bare?: boolean
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-3xl bg-sky", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- images are unoptimized in this static build
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className={cn("absolute inset-0 size-full object-cover", zoom && "motion-safe:animate-[kenburns_24s_ease-in-out_infinite_alternate]")}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 grid place-items-center bg-[radial-gradient(120%_90%_at_20%_10%,color-mix(in_oklch,var(--primary)_14%,var(--sky)),var(--sky)_55%,color-mix(in_oklch,var(--cta)_16%,var(--sky)))]"
        >
          {!bare && <span className="grid size-16 place-items-center rounded-2xl bg-background/70 text-primary shadow-sm ring-1 ring-primary/10 backdrop-blur">
            <Icon className="size-7" aria-hidden strokeWidth={1.5} />
          </span>}
        </div>
      )}
    </div>
  )
}
