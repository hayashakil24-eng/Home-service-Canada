import type { Metadata } from "next"
import { Suspense } from "react"

import { RegisterForm } from "@/components/auth/register-form"

export const metadata: Metadata = { title: "Create an account" }

export default function RegisterPage() {
  return (
    <>
      <h1 className="text-4xl font-light tracking-tight">Create your account</h1>
      <p className="mt-3 mb-8 text-muted-foreground">It takes a minute. No card needed until you book.</p>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </>
  )
}
