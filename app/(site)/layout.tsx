import { HouseIcon } from "lucide-react"
import Link from "next/link"

import { BrandMenu } from "@/components/hs/brand-picker"
import { ModeToggle } from "@/kit/shell/mode-toggle"

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <div className="bg-accent px-4 py-1.5 text-center text-xs font-medium text-accent-foreground">
        Demo preview: bookings and accounts use sample data
      </div>
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-heading text-lg font-bold tracking-tight"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <HouseIcon className="size-4.5" aria-hidden />
            </span>
            HomeHelp
          </Link>
          <nav className="flex items-center gap-1 text-sm font-medium">
            <Link
              href="/provider"
              className="rounded-lg px-2 py-2 hover:bg-muted sm:px-3"
            >
              For pros
            </Link>
            <Link
              href="/admin"
              className="rounded-lg px-2 py-2 hover:bg-muted sm:px-3"
            >
              Admin
            </Link>
            <BrandMenu />
            <ModeToggle />
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
          <div className="flex flex-col gap-1">
            <p>© {new Date().getFullYear()} HomeHelp Canada. Prices in CAD.</p>
            <p>
              Designed &amp; developed by <span className="font-semibold text-foreground">Softdap</span>
            </p>
          </div>
          <div className="flex gap-4">
            <Link href="/provider" className="hover:text-foreground">
              Provider dashboard
            </Link>
            <Link href="/admin" className="hover:text-foreground">
              Admin panel
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
