"use client"

import { CheckCircle2Icon } from "lucide-react"
import { useState } from "react"

import { authInput, FormField } from "@/components/auth/form-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { emailError } from "@/features/auth/validate"
import { normalizePostal, SERVICES } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

type V = { service: string; postal: string; when: string; details: string; name: string; email: string }
const EMPTY: V = { service: "", postal: "", when: "this-week", details: "", name: "", email: "" }

/** "Request a quote": not sure who to pick? We match you with up to 3 pros (demo: shows a confirmation). */
export function QuoteForm() {
  const [v, setV] = useState<V>(EMPTY)
  const [errors, setErrors] = useState<Partial<V>>({})
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle")
  const on = (k: keyof V) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setV((c) => ({ ...c, [k]: e.target.value }))
    setErrors((c) => ({ ...c, [k]: undefined }))
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found: Partial<V> = {
      service: v.service ? undefined : "Pick a service.",
      postal: normalizePostal(v.postal) ? undefined : "Enter a postal code like M5V 2T6.",
      details: v.details.trim().length >= 10 ? undefined : "Tell us a little more (at least 10 characters).",
      name: v.name.trim().length >= 2 ? undefined : "Enter your name.",
      email: emailError(v.email),
    }
    setErrors(found)
    const first = (Object.keys(found) as (keyof V)[]).find((k) => found[k])
    if (first) return e.currentTarget.querySelector<HTMLElement>(`#quote-${first}`)?.focus()
    setState("sending")
    await new Promise((r) => setTimeout(r, 800))
    setState("sent")
  }

  if (state === "sent")
    return (
      <div className="flex flex-col items-center rounded-3xl border bg-card p-10 text-center" role="status">
        <CheckCircle2Icon className="size-12 text-success" aria-hidden />
        <h3 className="mt-4 text-2xl font-light tracking-tight">Request sent</h3>
        <p className="mt-2 max-w-sm text-muted-foreground">We&apos;ll email {v.email.trim()} with up to 3 matching pros within one business hour.</p>
        <Button variant="outline" className="mt-6 h-11 rounded-full px-5" onClick={() => { setV(EMPTY); setState("idle") }}>
          Send another request
        </Button>
      </div>
    )

  return (
    <form noValidate onSubmit={submit} className="grid gap-5 rounded-3xl border bg-card p-6 shadow-[var(--surface-shadow-raised)] sm:grid-cols-2 sm:p-8">
      <FormField id="quote-service" label="Service" error={errors.service}>
        {(a) => (
          <NativeSelect {...a} className={cn(authInput, "w-full")} value={v.service} onChange={on("service")}>
            <NativeSelectOption value="">Choose a service</NativeSelectOption>
            {SERVICES.map((s) => <NativeSelectOption key={s.id} value={s.id}>{s.name}</NativeSelectOption>)}
          </NativeSelect>
        )}
      </FormField>
      <FormField id="quote-postal" label="Postal code" error={errors.postal}>
        {(a) => <Input {...a} placeholder="M5V 2T6" autoComplete="postal-code" className={cn(authInput, "uppercase")} value={v.postal} onChange={on("postal")} />}
      </FormField>
      <FormField id="quote-when" label="When" className="sm:col-span-2">
        {(a) => (
          <NativeSelect {...a} className={cn(authInput, "w-full")} value={v.when} onChange={on("when")}>
            <NativeSelectOption value="today">Today (urgent)</NativeSelectOption>
            <NativeSelectOption value="this-week">This week</NativeSelectOption>
            <NativeSelectOption value="flexible">I&apos;m flexible</NativeSelectOption>
          </NativeSelect>
        )}
      </FormField>
      <FormField id="quote-details" label="What do you need done?" error={errors.details} className="sm:col-span-2">
        {(a) => <Textarea {...a} rows={4} placeholder="e.g. Two outlets in the kitchen stopped working after a storm." className="rounded-xl bg-background px-3.5 py-3 text-[0.95rem]" value={v.details} onChange={on("details")} />}
      </FormField>
      <FormField id="quote-name" label="Your name" error={errors.name}>
        {(a) => <Input {...a} autoComplete="name" className={authInput} value={v.name} onChange={on("name")} />}
      </FormField>
      <FormField id="quote-email" label="Email" error={errors.email}>
        {(a) => <Input {...a} type="email" autoComplete="email" className={authInput} value={v.email} onChange={on("email")} />}
      </FormField>
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Free, no obligation. We reply within one business hour.</p>
        <Button type="submit" variant="cta" size="xl" disabled={state === "sending"}>
          {state === "sending" && <Spinner data-icon="inline-start" />}
          Request a quote
        </Button>
      </div>
    </form>
  )
}
