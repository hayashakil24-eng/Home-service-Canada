import type { Metadata } from "next"

import { ForgotForm } from "@/components/auth/forgot-form"

export const metadata: Metadata = { title: "Reset your password" }

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-4xl font-light tracking-tight">Reset your password</h1>
      <p className="mt-3 mb-8 text-muted-foreground">Enter the email you signed up with and we&apos;ll send you a reset link.</p>
      <ForgotForm />
    </>
  )
}
