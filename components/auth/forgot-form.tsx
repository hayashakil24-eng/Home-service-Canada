"use client"

import { MailCheckIcon } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { emailError } from "@/features/auth/validate"

import { authInput, FormField } from "./form-field"

/** Asks for an email, then always shows the same "check your inbox" message (never reveals if the account exists). */
export function ForgotForm() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string>()
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const err = emailError(email)
    setError(err)
    if (err) return
    setState("sending")
    await new Promise((r) => setTimeout(r, 700))
    setState("sent")
  }

  if (state === "sent")
    return (
      <div className="rounded-2xl border bg-card p-6" role="status">
        <span className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground">
          <MailCheckIcon className="size-5" aria-hidden />
        </span>
        <h2 className="mt-4 text-lg font-semibold">Check your inbox</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          If an account exists for <span className="font-medium text-foreground">{email.trim()}</span>, we sent a link to reset your password. It expires in 30 minutes.
        </p>
        <Button variant="outline" className="mt-5 h-11 w-full rounded-full" nativeButton={false} render={<Link href="/login" />}>
          Back to log in
        </Button>
      </div>
    )

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      <FormField id="forgot-email" label="Email" error={error}>
        {(a) => <Input {...a} type="email" inputMode="email" autoComplete="email" autoFocus className={authInput} value={email} onChange={(e) => { setEmail(e.target.value); setError(undefined) }} />}
      </FormField>
      <Button type="submit" variant="cta" size="xl" className="w-full" disabled={state === "sending"}>
        {state === "sending" && <Spinner data-icon="inline-start" />}
        Send reset link
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Remembered it? <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">Log in</Link>
      </p>
    </form>
  )
}
