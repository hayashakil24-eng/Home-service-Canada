import { LockIcon, LockOpenIcon, MailIcon, PhoneIcon } from "lucide-react"

import { maskEmail, maskPhone, type Provider } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

/** The pro's phone + email, masked and blurred. The real values never render until the deposit is paid. */
export function LockedContact({ provider, compact, className }: { provider: Pick<Provider, "phone" | "email">; compact?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-2xl border border-dashed bg-muted/50 px-3.5 py-2.5", className)}>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-background text-muted-foreground ring-1 ring-border">
        <LockIcon className="size-3.5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="sr-only">Contact details are locked until you book.</p>
        <p className="flex items-center gap-1.5 truncate text-muted-foreground select-none" aria-hidden>
          <PhoneIcon className="size-3.5 shrink-0" /> <span className="blur-[3px]">{maskPhone(provider.phone)}</span>
        </p>
        {!compact && (
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-muted-foreground select-none" aria-hidden>
            <MailIcon className="size-3.5 shrink-0" /> <span className="blur-[3px]">{maskEmail(provider.email)}</span>
          </p>
        )}
      </div>
      <span className="shrink-0 text-xs font-medium text-muted-foreground">Unlocks after booking</span>
    </div>
  )
}

/** Shown after the deposit is paid: real phone + email with call and email buttons. */
export function UnlockedContact({ provider, className }: { provider: Pick<Provider, "name" | "phone" | "email">; className?: string }) {
  const first = provider.name.split(" ")[0]
  return (
    <div className={cn("flex flex-col gap-3 rounded-2xl border border-success/30 bg-success/8 p-4 sm:flex-row sm:items-center", className)}>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success/15 text-success">
        <LockOpenIcon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 text-sm">
        <p className="flex items-center gap-2 font-medium"><PhoneIcon className="size-3.5 text-muted-foreground" aria-hidden />{provider.phone ?? "No phone on file"}</p>
        <p className="mt-1 flex items-center gap-2 truncate font-medium"><MailIcon className="size-3.5 text-muted-foreground" aria-hidden />{provider.email ?? "No email on file"}</p>
      </div>
      <div className="flex gap-2">
        {provider.phone && <a href={`tel:${provider.phone}`} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"><PhoneIcon className="size-3.5" aria-hidden /> Call {first}</a>}
        {provider.email && <a href={`mailto:${provider.email}`} className="inline-flex h-10 items-center gap-1.5 rounded-full border bg-background px-4 text-sm font-medium hover:bg-muted"><MailIcon className="size-3.5" aria-hidden /> Email</a>}
      </div>
    </div>
  )
}
