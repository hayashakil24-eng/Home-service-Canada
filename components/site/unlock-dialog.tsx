"use client"

import {
  AlertCircleIcon,
  CreditCardIcon,
  LockIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"

import { authInput, FormField } from "@/components/auth/form-field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { useNotifications } from "@/features/notifications/store"
import type { User } from "@/lib/auth"
import { useAuth } from "@/lib/auth-store"
import { useBilling } from "@/lib/billing-store"
import {
  BRAND_LABEL,
  type CardErrors,
  type CardInput,
  cardBrand,
  cardLabel,
  DECLINE_TEST_CARD,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  type SavedCard,
  toSavedCard,
  validateCard,
} from "@/lib/card"
import { cad, freeSlots, type Provider, toISODate } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"

const COUNTRIES = [
  ["CA", "Canada"],
  ["US", "United States"],
  ["GB", "United Kingdom"],
  ["FR", "France"],
  ["IN", "India"],
  ["AU", "Australia"],
] as const

export interface Slot {
  day: Date
  hour: number
  urgent: boolean
  label: string
}

/**
 * Unlock & Book checkout (MOCK). Step 1: add a card (only if none saved). Step 2: confirm and pay the deposit.
 * Paying creates the booking, a transaction and notifications, then opens the job page.
 */
export function UnlockDialog({
  open,
  onOpenChange,
  provider: p,
  user,
  slot,
  deposit,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  provider: Provider
  user: User
  slot: Slot
  deposit: number
}) {
  const router = useRouter()
  const savedCard = useBilling((s) => s.cards.find((c) => c.userId === user.id))
  // The parent gives this dialog a new `key` each time it opens, so this state starts fresh:
  // straight to "confirm" when a card is already saved.
  const [card, setCard] = useState<SavedCard | null>(savedCard ?? null) // card picked for this payment
  const [declined, setDeclined] = useState(false) // demo: the test "decline" card was used
  const [step, setStep] = useState<"card" | "confirm">(savedCard ? "confirm" : "card")
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState("")

  function onCardReady(c: SavedCard, isDeclineCard: boolean, save: boolean) {
    if (save && !isDeclineCard) useBilling.getState().addCard(c)
    setCard(c)
    setDeclined(isDeclineCard)
    setPayError("")
    setStep("confirm")
  }

  async function pay() {
    if (!card) return
    setPaying(true)
    setPayError("")
    await Promise.all([
      useHS.persist.rehydrate(),
      useBilling.persist.rehydrate(),
      useNotifications.persist.rehydrate(),
    ])
    await new Promise((r) => setTimeout(r, 1200)) // feels like a real card charge

    if (declined) {
      setPaying(false)
      return setPayError(
        "Your card was declined. No money was taken. Try a different card."
      )
    }
    if (
      !freeSlots(p, slot.day, useHS.getState().bookings).includes(slot.hour)
    ) {
      setPaying(false)
      return setPayError(
        "Someone just booked this time. Close this window and pick another time. You were not charged."
      )
    }

    const booking = useHS.getState().addBooking({
      providerId: p.id,
      customerId: user.id,
      customerName: user.name,
      postal: user.postal ?? "",
      date: toISODate(slot.day),
      hour: slot.hour,
      urgent: slot.urgent,
      total: deposit,
      deposit,
      paid: true,
    })
    useBilling.getState().addTransaction({
      userId: user.id,
      bookingId: booking.id,
      kind: "deposit",
      description: `Booking deposit · ${p.name}`,
      amount: deposit,
      cardLabel: cardLabel(card),
    })
    const first = p.name.split(" ")[0]
    const notify = useNotifications.getState().add
    notify({
      userId: user.id,
      title: "Deposit paid, contact unlocked",
      body: `${first} got your job offer for ${slot.label}. We'll tell you when they accept.`,
      href: `/jobs/${booking.id}`,
      category: "payment",
    })
    const proUser = useAuth.getState().users.find((u) => u.providerId === p.id)
    if (proUser)
      notify({
        userId: proUser.id,
        title: "New job offer",
        body: `${user.name} booked ${slot.label}. Deposit of ${cad(deposit)} paid.`,
        href: "/provider",
        category: "job",
      })

    router.push(`/jobs/${booking.id}?paid=1`)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !paying && onOpenChange(o)}>
      <DialogContent className="gap-0 rounded-3xl p-6 sm:max-w-md sm:p-7">
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-2xl font-light tracking-tight">
            {step === "card" ? "Add a card" : "Confirm your booking"}
          </DialogTitle>
          <DialogDescription>
            {step === "card"
              ? `Pay the ${cad(deposit)} deposit to unlock ${p.name.split(" ")[0]}'s contact.`
              : `${p.name} · ${slot.label}${slot.urgent ? " · Same-Day Urgent" : ""}`}
          </DialogDescription>
        </DialogHeader>

        {step === "card" ? (
          <CardForm
            onReady={onCardReady}
            onCancel={
              savedCard
                ? () => {
                    setCard(savedCard)
                    setDeclined(false)
                    setStep("confirm")
                  }
                : undefined
            }
          />
        ) : (
          card && (
            <div className="mt-6 flex min-w-0 flex-col gap-5">
              {payError && (
                <Alert variant="destructive" role="alert">
                  <AlertCircleIcon />
                  <AlertDescription>{payError}</AlertDescription>
                </Alert>
              )}
              <dl className="space-y-3 rounded-2xl bg-muted/60 p-4 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Deposit (1 hour)</dt>
                  <dd className="font-medium">{cad(deposit)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    Counts toward your bill
                  </dt>
                  <dd className="font-medium">Yes</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t pt-3">
                  <dt className="text-muted-foreground">Pay with</dt>
                  <dd className="flex items-center gap-2 font-medium">
                    <CreditCardIcon
                      className="size-4 text-muted-foreground"
                      aria-hidden
                    />
                    {cardLabel(card)}
                  </dd>
                </div>
              </dl>
              <Button
                variant="cta"
                size="xl"
                className="w-full rounded-full"
                onClick={pay}
                disabled={paying}
              >
                {paying ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <LockIcon aria-hidden />
                )}
                {paying
                  ? "Paying"
                  : `Pay ${cad(deposit)} deposit`}
              </Button>
              <button
                type="button"
                className="self-center rounded-full px-3 py-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline disabled:opacity-50"
                disabled={paying}
                onClick={() => setStep("card")}
              >
                Use a different card
              </button>
              <p className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheckIcon className="size-3.5 shrink-0" aria-hidden />
                Full refund if {p.name.split(" ")[0]} declines. Demo checkout:
                no real money moves.
              </p>
            </div>
          )
        )}
      </DialogContent>
    </Dialog>
  )
}

function CardForm({
  onReady,
  onCancel,
}: {
  onReady: (c: SavedCard, isDeclineCard: boolean, save: boolean) => void
  onCancel?: () => void
}) {
  const userId = useAuth((s) => s.sessionId) ?? ""
  const [form, setForm] = useState<CardInput>({
    number: "",
    expiry: "",
    cvc: "",
    country: "CA",
  })
  const [save, setSave] = useState(true)
  const [errors, setErrors] = useState<CardErrors>({})
  const brand = cardBrand(form.number)
  const set = (k: keyof CardInput, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const found = validateCard(form)
    setErrors(found)
    const firstBad = (["number", "expiry", "cvc", "country"] as const).find(
      (k) => found[k]
    )
    if (firstBad)
      return e.currentTarget
        .querySelector<HTMLElement>(`#card-${firstBad}`)
        ?.focus()
    // Only brand + last 4 + expiry leave this form. The full number and CVC are dropped here.
    onReady(
      toSavedCard(form, `c${Date.now().toString(36)}`, userId),
      digitsOnly(form.number) === DECLINE_TEST_CARD,
      save
    )
  }

  return (
    <form noValidate onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
      <FormField id="card-number" label="Card number" error={errors.number}>
        {(a) => (
          <div className="relative">
            <Input
              {...a}
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="1234 1234 1234 1234"
              className={`${authInput} pe-24 tabular-nums`}
              value={form.number}
              onChange={(e) => set("number", formatCardNumber(e.target.value))}
            />
            <span
              className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 rounded-md bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground"
              aria-live="polite"
            >
              {brand === "unknown" ? (
                <CreditCardIcon className="size-4" aria-label="Card" />
              ) : (
                BRAND_LABEL[brand]
              )}
            </span>
          </div>
        )}
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField id="card-expiry" label="Expiry" error={errors.expiry}>
          {(a) => (
            <Input
              {...a}
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM / YY"
              className={`${authInput} tabular-nums`}
              value={form.expiry}
              onChange={(e) => set("expiry", formatExpiry(e.target.value))}
            />
          )}
        </FormField>
        <FormField id="card-cvc" label="Security code" error={errors.cvc}>
          {(a) => (
            <Input
              {...a}
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder={brand === "amex" ? "4 digits" : "3 digits"}
              className={`${authInput} tabular-nums`}
              value={form.cvc}
              onChange={(e) =>
                set("cvc", digitsOnly(e.target.value).slice(0, 4))
              }
            />
          )}
        </FormField>
      </div>
      <FormField id="card-country" label="Country" error={errors.country}>
        {(a) => (
          <NativeSelect
            {...a}
            className="w-full [&_select]:h-11 [&_select]:rounded-xl [&_select]:bg-background [&_select]:ps-3.5 [&_select]:text-[0.95rem]"
            value={form.country}
            onChange={(e) => set("country", e.target.value)}
          >
            {COUNTRIES.map(([code, name]) => (
              <NativeSelectOption key={code} value={code}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        )}
      </FormField>
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 text-sm">
        <Checkbox
          checked={save}
          onCheckedChange={(v) => setSave(v === true)}
          className="mt-0.5"
        />
        <span>
          <span className="font-medium">Save card for future payments</span>
          <span className="block text-muted-foreground">
            We keep only the brand and last 4 digits.
          </span>
        </span>
      </label>
      <Button
        type="submit"
        variant="cta"
        size="xl"
        className="mt-1 w-full rounded-full"
      >
        Continue
      </Button>
      {onCancel && (
        <button
          type="button"
          className="self-center rounded-full px-3 py-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          onClick={onCancel}
        >
          Use my saved card
        </button>
      )}
      <p className="text-center text-xs text-muted-foreground">
        Demo: use 4242 4242 4242 4242, any future date, any CVC. 4000 0000 0000
        0002 shows a declined card.
      </p>
    </form>
  )
}
