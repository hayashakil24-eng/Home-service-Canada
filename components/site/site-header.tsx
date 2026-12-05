"use client"

import { MenuIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

import { BrandMenu } from "@/components/hs/brand-picker"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { ModeToggle } from "@/kit/shell/mode-toggle"
import { homeFor } from "@/lib/auth"
import { useAuth, useSession } from "@/lib/auth-store"
import { cn } from "@/lib/utils"

import { Logo } from "./logo"
import { SITE_NAV } from "./nav-links"
import { NotificationDrawer } from "./notification-drawer"
import { HOME_LABEL, UserMenu } from "./user-menu"

/** Sticky top bar like the video: logo left, links centre, yellow pill right. Gains a border once you scroll. */
export function SiteHeader() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { user, ready } = useSession()
  const logout = useAuth((s) => s.logout)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md transition-colors",
        scrolled ? "border-border" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 text-sm lg:flex">
          {SITE_NAV.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              className="rounded-full px-3.5 py-2 text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground"
            >
              {l.title}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          {/* Demo brand-colour picker: hidden on very small phones so the header fits. */}
          <div className="max-[359px]:hidden">
            <BrandMenu />
          </div>
          <ModeToggle />
          {user && <NotificationDrawer user={user} />}
          {user ? (
            <UserMenu user={user} />
          ) : (
            <Button variant="ghost" className={cn("hidden rounded-full px-4 sm:inline-flex", !ready && "invisible")} nativeButton={false} render={<Link href="/login" />}>
              Log in
            </Button>
          )}
          <Button variant="cta" className="hidden h-10 px-5 sm:inline-flex" nativeButton={false} render={<Link href="/#quote" />}>
            Get a quote
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Open menu" />}>
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-xs p-6">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <Logo />
              <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1 text-base">
                {SITE_NAV.map((l) => (
                  <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 hover:bg-muted">
                    {l.title}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-2">
                {user ? (
                  <>
                    <p className="px-1 text-sm text-muted-foreground">Signed in as <span className="font-medium text-foreground">{user.name}</span></p>
                    <Button variant="outline" className="h-11 rounded-full" nativeButton={false} render={<Link href={homeFor(user.role)} onClick={() => setOpen(false)} />}>
                      {HOME_LABEL[user.role]}
                    </Button>
                    <Button variant="ghost" className="h-11 rounded-full" onClick={() => { logout(); setOpen(false) }}>
                      Log out
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" className="h-11 rounded-full" nativeButton={false} render={<Link href="/login" onClick={() => setOpen(false)} />}>
                    Log in
                  </Button>
                )}
                <Button variant="cta" size="xl" nativeButton={false} render={<Link href="/#quote" onClick={() => setOpen(false)} />}>
                  Get a quote
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
