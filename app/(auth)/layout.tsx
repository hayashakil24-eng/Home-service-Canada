import { ArrowLeftIcon } from "lucide-react"
import Link from "next/link"

import { AuthPanel } from "@/components/auth/auth-panel"
import { Logo } from "@/components/site/logo"
import { ModeToggle } from "@/kit/shell/mode-toggle"

/** Split screen for login / register / forgot password: form left, brand panel right (panel hidden on phones). */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-background text-foreground lg:grid-cols-[1fr_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-1">
            <Link href="/" className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
              <ArrowLeftIcon className="size-4" aria-hidden /> Home
            </Link>
            <ModeToggle />
          </div>
        </div>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</main>
        <p className="text-center text-xs text-muted-foreground">
          Demo: accounts are saved in this browser only. ·{" "}
          <Link href="/terms" className="underline-offset-4 hover:underline">Terms</Link> ·{" "}
          <Link href="/privacy" className="underline-offset-4 hover:underline">Privacy</Link>
        </p>
      </div>
      <AuthPanel />
    </div>
  )
}
