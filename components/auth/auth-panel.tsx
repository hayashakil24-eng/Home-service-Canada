import { BadgeCheckIcon, CreditCardIcon, StarIcon, UnlockIcon } from "lucide-react"

const POINTS = [
  { icon: BadgeCheckIcon, text: "Every pro is ID- and licence-checked" },
  { icon: UnlockIcon, text: "Unlock contact details with one small deposit" },
  { icon: CreditCardIcon, text: "Link your card once, pay in one tap after that" },
]

/** The right half of the login/register screens: calm navy brand panel with trust points and a review. */
export function AuthPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-auth-panel text-auth-panel-foreground lg:flex lg:flex-col lg:justify-between lg:p-14">
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 size-[34rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--auth-panel-live)_35%,transparent),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-24 size-[30rem] rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--cta)_18%,transparent),transparent_70%)]" />

      <div className="relative">
        <p className="text-xs font-semibold tracking-[0.16em] text-auth-panel-live uppercase">HomeHelp Canada</p>
        <h2 className="mt-6 max-w-md text-5xl leading-[1.08] font-light tracking-tight">Trusted pros, one tap away.</h2>
        <ul className="mt-10 flex flex-col gap-5">
          {POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-4 text-[0.95rem] opacity-90">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10">
                <Icon className="size-4.5" aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <figure className="relative max-w-md rounded-2xl bg-white/8 p-6 ring-1 ring-white/10 backdrop-blur">
        <div className="flex gap-0.5 text-auth-panel-rating" aria-label="5 out of 5 stars">
          {Array.from({ length: 5 }, (_, i) => (
            <StarIcon key={i} className="size-4 fill-current" aria-hidden />
          ))}
        </div>
        <blockquote className="mt-3 text-[0.95rem] leading-relaxed">
          &ldquo;Our panel tripped at 9pm. I unlocked an electrician in two minutes and she was here before ten.&rdquo;
        </blockquote>
        <figcaption className="mt-4 text-sm opacity-75">Sarah K. · Toronto, ON</figcaption>
      </figure>
    </aside>
  )
}
