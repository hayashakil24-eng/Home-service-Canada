"use client"

import { AlertCircleIcon } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/config/demo-accounts"
import { PasswordInput } from "@/features/auth/password-input"
import { homeFor, safeNext } from "@/lib/auth"
import { useAuth } from "@/lib/auth-store"

import { authInput, FormField } from "./form-field"

type Errors = { email?: string; password?: string; form?: string }

/** Email + password login. `door="admin"` is the private admin screen: no sign-up link, admins only. */
export function LoginForm({ door = "public" }: { door?: "public" | "admin" }) {
  const router = useRouter()
  const params = useSearchParams()
  const login = useAuth((s) => s.login)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found: Errors = {
      email: email.trim() ? undefined : "Enter your email address.",
      password: password ? undefined : "Enter your password.",
    }
    setErrors(found)
    if (found.email || found.password) {
      e.currentTarget.querySelector<HTMLElement>(found.email ? "#login-email" : "#login-password")?.focus()
      return
    }
    setPending(true)
    await useAuth.persist.rehydrate()
    await new Promise((r) => setTimeout(r, 500)) // feels like a real request
    const result = login(email, password, door)
    if ("error" in result) {
      setErrors({ form: result.error })
      setPending(false)
      return
    }
    router.replace(safeNext(params.get("next")) ?? homeFor(result.user.role))
  }

  function fill(kind: "customer" | "provider") {
    setEmail(DEMO_ACCOUNTS[kind].email)
    setPassword(DEMO_PASSWORD)
    setErrors({})
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
      {errors.form && (
        <Alert variant="destructive" role="alert">
          <AlertCircleIcon />
          <AlertDescription>{errors.form}</AlertDescription>
        </Alert>
      )}
      <FormField id="login-email" label="Email" error={errors.email}>
        {(a) => <Input {...a} type="email" inputMode="email" autoComplete="email" autoFocus className={authInput} value={email} onChange={(e) => setEmail(e.target.value)} />}
      </FormField>
      <FormField
        id="login-password"
        label={
          <span className="flex w-full items-center justify-between">
            Password
            {door === "public" && (
              <Link href="/forgot-password" className="text-sm font-normal text-primary underline-offset-4 hover:underline">
                Forgot password?
              </Link>
            )}
          </span>
        }
        error={errors.password}
      >
        {(a) => <PasswordInput {...a} autoComplete="current-password" className={authInput} value={password} onChange={(e) => setPassword(e.target.value)} />}
      </FormField>
      <Button type="submit" variant={door === "admin" ? "default" : "cta"} size="xl" className="mt-1 w-full rounded-full" disabled={pending}>
        {pending && <Spinner data-icon="inline-start" />}
        {pending ? "Logging in" : "Log in"}
      </Button>

      {door === "public" ? (
        <>
          <p className="text-center text-sm text-muted-foreground">
            New to HomeHelp?{" "}
            <Link href={`/register${params.get("next") ? `?next=${encodeURIComponent(params.get("next")!)}` : ""}`} className="font-medium text-primary underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
          <div className="rounded-2xl border border-dashed bg-sky/50 p-4 text-sm">
            <p className="font-medium">Demo accounts</p>
            <p className="mt-1 text-muted-foreground">Fill the form with a sample account to look around.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => fill("customer")}>
                Customer
              </Button>
              <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => fill("provider")}>
                Pro (electrician / plumber)
              </Button>
            </div>
          </div>
        </>
      ) : (
        <p className="text-center text-xs text-muted-foreground">
          Demo admin: {DEMO_ACCOUNTS.admin.email} · {DEMO_PASSWORD}
        </p>
      )}
    </form>
  )
}
