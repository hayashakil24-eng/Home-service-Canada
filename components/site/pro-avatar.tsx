import { Initials } from "@/components/hs/bits"
import { type Provider, providerPhoto } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

/** The pro's portrait, or their initials when there is no photo. */
export function ProAvatar({ provider, className }: { provider: Pick<Provider, "name" | "photo">; className?: string }) {
  const src = providerPhoto(provider)
  if (!src) return <Initials name={provider.name} className={className} />
  // eslint-disable-next-line @next/next/no-img-element -- static build, images unoptimized
  return <img src={src} alt="" className={cn("size-12 shrink-0 rounded-full object-cover", className)} />
}
