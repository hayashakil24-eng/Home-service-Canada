import { SearchIcon, StarIcon, UnlockIcon } from "lucide-react"

import { Reveal } from "./reveal"

export const CUSTOMER_STEPS = [
  { icon: SearchIcon, title: "Find a pro", text: "Search by service and postal code. Compare verified pros by rating, price and real availability." },
  { icon: UnlockIcon, title: "Unlock & book", text: "Pick a time and pay a one-hour deposit with your saved card. Their contact unlocks and they get your job offer." },
  { icon: StarIcon, title: "Get it done & review", text: "Track the job live. When it's finished, the rest is charged automatically and you leave a review." },
]

/** Three numbered step cards. */
export function Steps({ items = CUSTOMER_STEPS }: { items?: { icon: typeof SearchIcon; title: string; text: string }[] }) {
  return (
    <ol className="grid gap-4 md:grid-cols-3">
      {items.map(({ icon: Icon, title, text }, i) => (
        <Reveal key={title} delay={i * 0.08} className="h-full">
          <li className="flex h-full flex-col rounded-3xl border bg-card p-7">
            <div className="flex items-center justify-between">
              <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="text-sm font-medium text-muted-foreground">Step {i + 1}</span>
            </div>
            <h3 className="mt-8 text-xl font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
          </li>
        </Reveal>
      ))}
    </ol>
  )
}
