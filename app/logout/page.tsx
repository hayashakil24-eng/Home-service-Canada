"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { Spinner } from "@/components/ui/spinner"
import { useAuth } from "@/lib/auth-store"

/** Visiting /logout ends the session and returns to the home page (used by the dashboard user menu). */
export default function LogoutPage() {
  const router = useRouter()
  useEffect(() => {
    void useAuth.persist.rehydrate()?.then(() => {
      useAuth.getState().logout()
      router.replace("/")
    })
  }, [router])
  return (
    <main className="grid min-h-dvh place-items-center text-muted-foreground">
      <span className="flex items-center gap-2"><Spinner /> Logging out…</span>
    </main>
  )
}
