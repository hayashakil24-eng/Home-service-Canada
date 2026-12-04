import { ShieldIcon } from "lucide-react"
import type { Metadata } from "next"
import { Suspense } from "react"

import { LoginForm } from "@/components/auth/login-form"

// Private: not linked from the site and hidden from search engines.
export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } }

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-muted px-5 py-12 text-foreground">
      <div className="w-full max-w-sm rounded-3xl border bg-card p-8 shadow-[var(--surface-shadow-raised)]">
        <span className="grid size-11 place-items-center rounded-2xl bg-foreground text-background">
          <ShieldIcon className="size-5" aria-hidden />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">HomeHelp Admin</h1>
        <p className="mt-1 mb-7 text-sm text-muted-foreground">Staff only. Every sign-in is logged.</p>
        <Suspense>
          <LoginForm door="admin" />
        </Suspense>
      </div>
    </main>
  )
}
