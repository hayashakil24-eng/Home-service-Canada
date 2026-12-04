import Link from "next/link"

import { Logo } from "./logo"

const COLUMNS = [
  {
    title: "Customers",
    links: [
      { title: "All services", href: "/services" },
      { title: "How it works", href: "/how-it-works" },
      { title: "Safety & verification", href: "/safety" },
      { title: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Pros",
    links: [
      { title: "Become a Pro", href: "/become-a-pro" },
      { title: "Pro log in", href: "/login" },
      { title: "Provider dashboard", href: "/provider" },
    ],
  },
  {
    title: "Legal",
    links: [
      { title: "Terms of Service", href: "/terms" },
      { title: "Privacy Policy", href: "/privacy" },
      { title: "Refund Policy", href: "/refund-policy" },
    ],
  },
]

/** Footer like the video: brand + one line on the left, link columns on the right, small print below. */
export function SiteFooter() {
  return (
    <footer className="border-t bg-sky/60">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.4fr_2fr]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Verified electricians, plumbers, cleaners and handymen across Canada. Pay securely, unlock the pro, get it done.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{col.title}</h2>
              <ul className="mt-4 flex flex-col gap-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="transition-colors hover:text-primary">
                      {l.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:px-8">
          <p>© {new Date().getFullYear()} HomeHelp Canada. All prices in CAD. Demo with sample data.</p>
          <p>
            Designed &amp; developed by <span className="font-semibold text-foreground">Softdap</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
