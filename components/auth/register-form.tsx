"use client"

import { ArrowLeftIcon, BriefcaseIcon, CheckIcon, HomeIcon } from "lucide-react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { PasswordInput } from "@/features/auth/password-input"
import { StrengthMeter } from "@/kit/auth/password-strength"
import { homeFor, PASSWORD_MIN, type RegisterErrors, type RegisterInput, safeNext, validateAccount, validateBusiness } from "@/lib/auth"
import { useAuth } from "@/lib/auth-store"
import { SERVICES } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

import { authInput, FormField } from "./form-field"

type Step = "role" | "account" | "business"

const ROLES = [
  { id: "customer", icon: HomeIcon, title: "I need a pro", text: "Book trusted electricians, plumbers, cleaners and more." },
  { id: "provider", icon: BriefcaseIcon, title: "I'm a pro", text: "Get job offers near you and grow your business." },
] as const

/** Multi-step sign-up: pick a role → account details → (pros only) business details. */
export function RegisterForm() {
  const router = useRouter()
  const params = useSearchParams()
  const preset = params.get("role")
  const register = useAuth((s) => s.register)
  const [step, setStep] = useState<Step>(preset === "provider" || preset === "customer" ? "account" : "role")
  const [v, setV] = useState<RegisterInput>({
    role: preset === "provider" ? "provider" : "customer",
    name: "",
    email: "",
    phone: "",
    postal: "",
    password: "",
    agree: false,
    serviceId: "",
    hourlyRate: "",
    city: "",
  })
  const [errors, setErrors] = useState<RegisterErrors>({})
  const [pending, setPending] = useState(false)
  const isPro = v.role === "provider"
  const steps: Step[] = isPro ? ["role", "account", "business"] : ["role", "account"]

  const set = <K extends keyof RegisterInput>(key: K, value: RegisterInput[K]) => {
    setV((cur) => ({ ...cur, [key]: value }))
    setErrors((cur) => ({ ...cur, [key]: undefined }))
  }
  const text = (key: keyof RegisterInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => set(key, e.target.value as never)

  function focusFirst(form: HTMLFormElement, found: RegisterErrors) {
    const first = Object.keys(found).find((k) => found[k as keyof RegisterInput])
    form.querySelector<HTMLElement>(`#reg-${first}`)?.focus()
  }

  async function finish() {
    setPending(true)
    await useAuth.persist.rehydrate()
    await new Promise((r) => setTimeout(r, 600))
    const user = await register(v)
    router.replace(safeNext(params.get("next")) ?? homeFor(user.role))
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    if (step === "account") {
      await useAuth.persist.rehydrate()
      const found = validateAccount(v, useAuth.getState().users)
      setErrors(found)
      if (Object.keys(found).length) return focusFirst(form, found)
      if (isPro) return setStep("business")
      return finish()
    }
    if (step === "business") {
      const found = validateBusiness(v)
      setErrors(found)
      if (Object.keys(found).length) return focusFirst(form, found)
      return finish()
    }
  }

  return (
    <div>
      {/* Progress */}
      <ol className="mb-8 flex items-center gap-2" aria-label="Sign-up steps">
        {steps.map((s, i) => {
          const done = steps.indexOf(step) > i
          const current = s === step
          return (
            <li key={s} className="flex flex-1 items-center gap-2" aria-current={current ? "step" : undefined}>
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold",
                  current && "border-primary bg-primary text-primary-foreground",
                  done && "border-primary bg-accent text-accent-foreground",
                )}
              >
                {done ? <CheckIcon className="size-3.5" aria-hidden /> : i + 1}
              </span>
              <span className={cn("hidden text-xs sm:block", current ? "font-medium" : "text-muted-foreground")}>
                {s === "role" ? "Account type" : s === "account" ? "Your details" : "Your business"}
              </span>
              {i < steps.length - 1 && <span className="h-px flex-1 bg-border" aria-hidden />}
            </li>
          )
        })}
      </ol>

      {step === "role" && (
        <div className="flex flex-col gap-3" role="radiogroup" aria-label="Account type">
          {ROLES.map(({ id, icon: Icon, title, text: blurb }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={v.role === id}
              onClick={() => set("role", id)}
              className={cn(
                "flex items-center gap-4 rounded-2xl border bg-card p-5 text-start transition-all hover:border-primary/40",
                v.role === id && "border-primary ring-3 ring-primary/15",
              )}
            >
              <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl bg-muted", v.role === id && "bg-primary text-primary-foreground")}>
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{title}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">{blurb}</span>
              </span>
              <span className={cn("grid size-5 place-items-center rounded-full border", v.role === id && "border-primary bg-primary text-primary-foreground")}>
                {v.role === id && <CheckIcon className="size-3" aria-hidden />}
              </span>
            </button>
          ))}
          <Button variant="cta" size="xl" className="mt-3 w-full" onClick={() => setStep("account")}>
            Continue
          </Button>
        </div>
      )}

      {step !== "role" && (
        <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
          {step === "account" && (
            <>
              <FormField id="reg-name" label="Full name" error={errors.name}>
                {(a) => <Input {...a} autoComplete="name" autoFocus className={authInput} value={v.name} onChange={text("name")} />}
              </FormField>
              <FormField id="reg-email" label="Email" error={errors.email}>
                {(a) => <Input {...a} type="email" inputMode="email" autoComplete="email" className={authInput} value={v.email} onChange={text("email")} />}
              </FormField>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField id="reg-phone" label="Phone" optional={!isPro} error={errors.phone} hint={isPro ? "Shared only after a customer pays." : undefined}>
                  {(a) => <Input {...a} type="tel" inputMode="tel" autoComplete="tel" placeholder="416-555-0142" className={authInput} value={v.phone} onChange={text("phone")} />}
                </FormField>
                {!isPro && (
                  <FormField id="reg-postal" label="Postal code" error={errors.postal}>
                    {(a) => <Input {...a} autoComplete="postal-code" placeholder="M5V 2T6" className={cn(authInput, "uppercase")} value={v.postal} onChange={text("postal")} />}
                  </FormField>
                )}
              </div>
              <FormField id="reg-password" label="Password" error={errors.password} hint={`At least ${PASSWORD_MIN} characters.`}>
                {(a) => (
                  <>
                    <PasswordInput {...a} autoComplete="new-password" className={authInput} value={v.password} onChange={text("password")} />
                    <StrengthMeter password={v.password} minimum={PASSWORD_MIN} />
                  </>
                )}
              </FormField>
              <div>
                <label className="flex items-start gap-3 text-sm">
                  <Checkbox id="reg-agree" checked={v.agree} onCheckedChange={(c) => set("agree", c === true)} aria-invalid={errors.agree ? true : undefined} aria-describedby={errors.agree ? "reg-agree-error" : undefined} className="mt-0.5" />
                  <span className="text-muted-foreground">
                    I agree to the{" "}
                    <Link href="/terms" className="text-primary underline-offset-4 hover:underline">Terms of Service</Link> and{" "}
                    <Link href="/privacy" className="text-primary underline-offset-4 hover:underline">Privacy Policy</Link>.
                  </span>
                </label>
                {errors.agree && <p id="reg-agree-error" className="mt-1.5 text-sm text-destructive">{errors.agree}</p>}
              </div>
            </>
          )}

          {step === "business" && (
            <>
              <FormField id="reg-serviceId" label="Main service" error={errors.serviceId}>
                {(a) => (
                  <NativeSelect {...a} className={cn(authInput, "w-full")} value={v.serviceId} onChange={text("serviceId")}>
                    <NativeSelectOption value="">Choose a service</NativeSelectOption>
                    {SERVICES.map((s) => (
                      <NativeSelectOption key={s.id} value={s.id}>{s.name}</NativeSelectOption>
                    ))}
                  </NativeSelect>
                )}
              </FormField>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField id="reg-hourlyRate" label="Hourly rate (CAD)" error={errors.hourlyRate}>
                  {(a) => <Input {...a} type="number" inputMode="decimal" min={20} max={300} placeholder="85" className={authInput} value={v.hourlyRate} onChange={text("hourlyRate")} />}
                </FormField>
                <FormField id="reg-city" label="City" error={errors.city}>
                  {(a) => <Input {...a} autoComplete="address-level2" placeholder="Toronto, ON" className={authInput} value={v.city} onChange={text("city")} />}
                </FormField>
              </div>
              <p className="rounded-2xl bg-sky/60 p-4 text-sm text-muted-foreground">
                Next, upload your ID and trade licence from your dashboard. You start receiving job offers once we verify them.
              </p>
            </>
          )}

          <div className="mt-1 flex gap-3">
            <Button type="button" variant="outline" size="xl" className="rounded-full px-4" aria-label="Back" onClick={() => setStep(step === "business" ? "account" : "role")}>
              <ArrowLeftIcon aria-hidden />
            </Button>
            <Button type="submit" variant="cta" size="xl" className="flex-1" disabled={pending}>
              {pending && <Spinner data-icon="inline-start" />}
              {pending ? "Creating account" : step === "account" && isPro ? "Continue" : "Create account"}
            </Button>
          </div>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">Log in</Link>
      </p>
    </div>
  )
}
