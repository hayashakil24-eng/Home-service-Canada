"use client"

import { CheckIcon, HomeIcon, MapPinIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"

import { authInput, FormField } from "@/components/auth/form-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { PasswordInput } from "@/features/auth/password-input"
import {
  type Address,
  type AddressErrors,
  checkPasswordChange,
  DEFAULT_PREFS,
  mockHash,
  normalizePhone,
  type NotifyPrefs,
  PROVINCES,
  type User,
  validateAddress,
} from "@/lib/auth"
import { useAuth } from "@/lib/auth-store"
import { normalizePostal } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

import { AccountShell } from "./account-shell"

export function AccountPage() {
  return (
    <AccountShell title="Account" description="Your details, addresses, password and notifications.">
      {(user) => (
        <div className="grid gap-6">
          <Profile user={user} />
          <Addresses user={user} />
          <Password user={user} />
          <Prefs user={user} />
        </div>
      )}
    </AccountShell>
  )
}

function Card({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 rounded-3xl border bg-card p-6 sm:p-8 lg:grid-cols-[16rem_1fr]">
      <div>
        <h2 id={id} className="text-lg font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  )
}

/** A short "Saved" tick next to a button after it worked. */
function Saved({ show }: { show: boolean }) {
  return (
    <span role="status" className={cn("flex items-center gap-1.5 text-sm text-success transition-opacity", show ? "opacity-100" : "opacity-0")}>
      {show && <><CheckIcon className="size-4" aria-hidden /> Saved</>}
    </span>
  )
}

function useFlash() {
  const [on, setOn] = useState(false)
  return [on, () => { setOn(true); setTimeout(() => setOn(false), 2500) }] as const
}

function Profile({ user }: { user: User }) {
  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone ?? "")
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({})
  const [saved, flash] = useFlash()

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const next = {
      name: name.trim().length >= 2 ? undefined : "Enter your full name.",
      phone: !phone.trim() || normalizePhone(phone) ? undefined : "Enter a 10-digit Canadian phone number.",
    }
    setErrors(next)
    if (next.name || next.phone) return
    const clean = normalizePhone(phone) ?? undefined
    useAuth.getState().updateUser(user.id, { name: name.trim(), phone: clean })
    setPhone(clean ?? "")
    flash()
  }

  return (
    <Card id="profile" title="Profile" description="Pros see your name and phone after you book them.">
      <form noValidate onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        <FormField id="acc-name" label="Full name" error={errors.name}>
          {(a) => <Input {...a} autoComplete="name" className={authInput} value={name} onChange={(e) => setName(e.target.value)} />}
        </FormField>
        <FormField id="acc-phone" label="Phone" optional error={errors.phone}>
          {(a) => <Input {...a} type="tel" autoComplete="tel" placeholder="416-555-0142" className={authInput} value={phone} onChange={(e) => setPhone(e.target.value)} />}
        </FormField>
        <FormField id="acc-email" label="Email" hint="Contact us to change your email." className="sm:col-span-2">
          {(a) => <Input {...a} className={cn(authInput, "text-muted-foreground")} value={user.email} readOnly />}
        </FormField>
        <div className="flex items-center gap-4 sm:col-span-2">
          <Button type="submit" className="h-11 rounded-full px-5">Save profile</Button>
          <Saved show={saved} />
        </div>
      </form>
    </Card>
  )
}

const EMPTY_ADDRESS: Omit<Address, "id"> = { label: "Home", street: "", city: "", province: "ON", postal: "" }

function Addresses({ user }: { user: User }) {
  const list = user.addresses ?? []
  const [adding, setAdding] = useState(false)
  const [v, setV] = useState(EMPTY_ADDRESS)
  const [errors, setErrors] = useState<AddressErrors>({})
  const on = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value })
  const save = (addresses: Address[]) => useAuth.getState().updateUser(user.id, { addresses })

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const errs = validateAddress(v)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) return e.currentTarget.querySelector<HTMLElement>(`#addr-${first}`)?.focus()
    save([...list, { ...v, label: v.label.trim(), street: v.street.trim(), city: v.city.trim(), postal: normalizePostal(v.postal)!, id: `a${Date.now().toString(36)}` }])
    setV(EMPTY_ADDRESS)
    setAdding(false)
  }

  return (
    <Card id="addresses" title="Addresses" description="Saved places where you get work done. Canada only.">
      {list.length === 0 && !adding && (
        <p className="flex items-center gap-2 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
          <MapPinIcon className="size-4" aria-hidden /> No saved addresses yet.
        </p>
      )}
      {list.length > 0 && (
        <ul className="grid grid-cols-1 gap-3">
          {list.map((a) => (
            <li key={a.id} className="flex items-center gap-3 rounded-2xl border p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted"><HomeIcon className="size-4" aria-hidden /></span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium">{a.label}</p>
                <p className="truncate text-muted-foreground">{a.street}, {a.city}, {a.province} {a.postal}</p>
              </div>
              <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-destructive" aria-label={`Remove ${a.label} address`} onClick={() => save(list.filter((x) => x.id !== a.id))}>
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <form noValidate onSubmit={submit} className="mt-4 grid gap-5 rounded-2xl border p-5 sm:grid-cols-2">
          <FormField id="addr-label" label="Name" error={errors.label}>
            {(a) => <Input {...a} placeholder="Home, Cottage…" className={authInput} value={v.label} onChange={on("label")} />}
          </FormField>
          <FormField id="addr-street" label="Street address" error={errors.street}>
            {(a) => <Input {...a} autoComplete="street-address" className={authInput} value={v.street} onChange={on("street")} />}
          </FormField>
          <FormField id="addr-city" label="City" error={errors.city}>
            {(a) => <Input {...a} autoComplete="address-level2" className={authInput} value={v.city} onChange={on("city")} />}
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField id="addr-province" label="Province" error={errors.province}>
              {(a) => (
                <NativeSelect {...a} className={cn(authInput, "w-full")} value={v.province} onChange={on("province")}>
                  {PROVINCES.map((p) => <NativeSelectOption key={p} value={p}>{p}</NativeSelectOption>)}
                </NativeSelect>
              )}
            </FormField>
            <FormField id="addr-postal" label="Postal code" error={errors.postal}>
              {(a) => <Input {...a} autoComplete="postal-code" placeholder="M5V 2T6" className={cn(authInput, "uppercase")} value={v.postal} onChange={on("postal")} />}
            </FormField>
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" className="h-11 rounded-full px-5">Save address</Button>
            <Button type="button" variant="ghost" className="h-11 rounded-full px-5" onClick={() => { setAdding(false); setErrors({}) }}>Cancel</Button>
          </div>
        </form>
      ) : (
        <Button variant="outline" className="mt-4 h-11 rounded-full px-5" onClick={() => setAdding(true)}>
          <PlusIcon data-icon="inline-start" /> Add address
        </Button>
      )}
    </Card>
  )
}

function Password({ user }: { user: User }) {
  const [v, setV] = useState({ current: "", next: "", confirm: "" })
  const [error, setError] = useState<ReturnType<typeof checkPasswordChange>>(null)
  const [saved, flash] = useFlash()
  const err = (f: "current" | "next" | "confirm") => (error?.field === f ? error.error : undefined)

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const problem = checkPasswordChange(user, v.current, v.next, v.confirm)
    setError(problem)
    if (problem) return e.currentTarget.querySelector<HTMLElement>(`#pw-${problem.field}`)?.focus()
    useAuth.getState().updateUser(user.id, { passwordHash: mockHash(v.next) })
    setV({ current: "", next: "", confirm: "" })
    flash()
  }

  return (
    <Card id="password" title="Password" description="Use at least 8 characters. A mix of words is easiest to remember.">
      <form noValidate onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        <FormField id="pw-current" label="Current password" error={err("current")} className="sm:col-span-2">
          {(a) => <PasswordInput {...a} className={authInput} autoComplete="current-password" value={v.current} onChange={(e) => setV({ ...v, current: e.target.value })} />}
        </FormField>
        <FormField id="pw-next" label="New password" error={err("next")}>
          {(a) => <PasswordInput {...a} className={authInput} autoComplete="new-password" value={v.next} onChange={(e) => setV({ ...v, next: e.target.value })} />}
        </FormField>
        <FormField id="pw-confirm" label="Type it again" error={err("confirm")}>
          {(a) => <PasswordInput {...a} className={authInput} autoComplete="new-password" value={v.confirm} onChange={(e) => setV({ ...v, confirm: e.target.value })} />}
        </FormField>
        <div className="flex items-center gap-4 sm:col-span-2">
          <Button type="submit" className="h-11 rounded-full px-5">Change password</Button>
          <Saved show={saved} />
        </div>
      </form>
    </Card>
  )
}

const PREF_ROWS: { key: keyof NotifyPrefs; title: string; text: string }[] = [
  { key: "jobEmail", title: "Job updates by email", text: "Offer accepted, pro on the way, job completed." },
  { key: "jobSms", title: "Job updates by text", text: "Same updates as a text message to your phone." },
  { key: "paymentEmail", title: "Payment receipts by email", text: "A receipt each time your card is charged." },
  { key: "tipsEmail", title: "Tips and offers", text: "Seasonal reminders and deals. About once a month." },
]

function Prefs({ user }: { user: User }) {
  const prefs = { ...DEFAULT_PREFS, ...user.notifyPrefs }
  return (
    <Card id="prefs" title="Notifications" description="In-app notifications are always on. Choose what else we send you.">
      <ul className="divide-y rounded-2xl border">
        {PREF_ROWS.map((r) => (
          <li key={r.key} className="flex items-center justify-between gap-4 p-4">
            <label htmlFor={`pref-${r.key}`} className="cursor-pointer text-sm">
              <span className="block font-medium">{r.title}</span>
              <span className="text-muted-foreground">{r.text}</span>
            </label>
            <Switch
              id={`pref-${r.key}`}
              checked={prefs[r.key] && !(r.key === "jobSms" && !user.phone)}
              disabled={r.key === "jobSms" && !user.phone}
              onCheckedChange={(on) => useAuth.getState().updateUser(user.id, { notifyPrefs: { ...prefs, [r.key]: on } })}
            />
          </li>
        ))}
      </ul>
      {!user.phone && <p className="mt-3 text-sm text-muted-foreground">Add a phone number in your profile to get texts.</p>}
    </Card>
  )
}
