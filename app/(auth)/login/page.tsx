import type { Metadata } from "next"
import { Suspense } from "react"

import { LoginForm } from "@/components/auth/login-form"

export const metadata: Metadata = { title: "Log in" }

export default function LoginPage() {
  return (
    <>
      <h1 className="text-4xl font-light tracking-tight">Welcome back</h1>
      <p className="mt-3 mb-8 text-muted-foreground">Log in to book pros, track your jobs or manage your business.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  )
}
