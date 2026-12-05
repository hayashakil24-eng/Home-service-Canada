"use client"

import { BanknoteIcon, CreditCardIcon, LandmarkIcon, WalletIcon } from "lucide-react"
import { useState } from "react"

import { authInput, FormField } from "@/components/auth/form-field"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { useNotifications } from "@/features/notifications/store"
import { cad, earningsSummary, type Provider } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"
import { type PayoutErrors, type PayoutInput, toPayoutMethod, validatePayout } from "@/lib/payout"
import { cn } from "@/lib/utils"

import { Stat } from "./job-offers"
import { PageSkeleton, SavedNote, useMe } from "./provider-gate"
import { useFlash } from "./use-flash"

export function Earnings() {
  const { me, user } = useMe()
  const bookings = useHS((s) => s.bookings)
  const fee = useHS((s) => s.settings.platformFee)
  const [confirm, setConfirm] = useState(false)
  if (!me) return <PageSkeleton label="Loading your earnings" />
  const money = earningsSummary(me.id, bookings, me.payouts, fee)
  const method = me.payoutMethod
  const methodLabel = method ? `${method.type === "bank" ? "Bank" : "Card"} •••• ${method.last4}` : null

  async function payOut() {
    setConfirm(false)
    useHS.getState().requestPayout(me!.id, money.available)
    if (!useNotifications.persist.hasHydrated()) await useNotifications.persist.rehydrate()
    useNotifications.getState().add({ userId: user.id, title: "Payout on its way", body: `${cad(money.available)} is going to ${methodLabel}. It arrives in 1–2 business days.`, href: "/provider/earnings", category: "payment" })
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Earnings"
        description={`You keep ${100 - Math.round(fee * 100)}% of every job. HomeHelp's ${Math.round(fee * 100)}% fee covers payments, insurance checks and support.`}
        actions={
          <AlertDialog open={confirm} onOpenChange={setConfirm}>
            <AlertDialogTrigger render={<Button size="lg" disabled={!method || money.available <= 0} />}>
              <BanknoteIcon data-icon="inline-start" /> Pay out{money.available > 0 && ` ${cad(money.available)}`}
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Send {cad(money.available)} to {methodLabel}?</AlertDialogTitle>
                <AlertDialogDescription>The money usually arrives in 1–2 business days.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Not now</AlertDialogCancel>
                <AlertDialogAction onClick={payOut}>Send payout</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Ready to pay out" value={cad(money.available)} hint={method ? `To ${methodLabel}` : "Add a payout method below"} />
        <Stat label="Coming up" value={cad(money.upcoming)} hint="Accepted jobs, after the fee" />
        <Stat label="Paid out so far" value={cad(money.paidOut)} />
        <Stat label="Jobs completed" value={String(money.jobsDone)} />
      </div>

      <section aria-labelledby="history-title">
        <h2 id="history-title" className="mb-3 text-lg font-semibold">Payout history</h2>
        {me.payouts?.length ? (
          <div className="overflow-hidden rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="ps-5">Date</TableHead>
                  <TableHead>Sent to</TableHead>
                  <TableHead className="pe-5 text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {me.payouts.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="ps-5">{new Date(p.at).toLocaleDateString("en-CA", { month: "short", day: "numeric", year: "numeric" })}</TableCell>
                    <TableCell className="text-muted-foreground">{p.to}</TableCell>
                    <TableCell className="pe-5 text-right font-medium tabular-nums">{cad(p.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState icon={WalletIcon} title="No payouts yet" description="Finish a job, then send the money to your bank here." className="rounded-xl border border-dashed py-10" />
        )}
      </section>

      <PayoutSettings me={me} />
    </div>
  )
}

function PayoutSettings({ me }: { me: Provider }) {
  const [v, setV] = useState<PayoutInput>({ type: me.payoutMethod?.type ?? "bank", holder: me.payoutMethod?.holder ?? me.name, transit: "", institution: "", account: "", card: "" })
  const [errors, setErrors] = useState<PayoutErrors>({})
  const [editing, setEditing] = useState(!me.payoutMethod)
  const [saved, flash] = useFlash()
  const on = (k: keyof PayoutInput) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value })

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const errs = validatePayout(v)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) return e.currentTarget.querySelector<HTMLElement>(`#po-${first}`)?.focus()
    useHS.getState().updateProvider(me.id, { payoutMethod: toPayoutMethod(v) })
    setV({ ...v, transit: "", institution: "", account: "", card: "" }) // don't keep full numbers in memory
    setEditing(false)
    flash()
  }

  return (
    <section aria-labelledby="payout-title" className="rounded-xl border bg-card p-6">
      <h2 id="payout-title" className="text-lg font-semibold">Payout method</h2>
      <p className="mt-1 text-sm text-muted-foreground">Where your money goes. We only keep the last 4 digits.</p>

      {!editing && me.payoutMethod ? (
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 rounded-lg border p-4">
            {me.payoutMethod.type === "bank" ? <LandmarkIcon className="size-5 text-muted-foreground" aria-hidden /> : <CreditCardIcon className="size-5 text-muted-foreground" aria-hidden />}
            <div className="text-sm">
              <p className="font-medium">{me.payoutMethod.type === "bank" ? "Bank account" : "Debit card"} •••• {me.payoutMethod.last4}</p>
              <p className="text-muted-foreground">{me.payoutMethod.holder}</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => setEditing(true)}>Change</Button>
          <SavedNote show={saved}>Payout method saved.</SavedNote>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="mt-5 grid max-w-2xl gap-5 sm:grid-cols-2">
          <fieldset className="sm:col-span-2">
            <legend className="sr-only">Payout type</legend>
            <div className="grid grid-cols-2 gap-2 sm:max-w-sm">
              {(["bank", "card"] as const).map((t) => (
                <label key={t} className={cn("flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm", v.type === t && "border-primary bg-primary/8")}>
                  <input type="radio" name="payout-type" className="accent-primary" checked={v.type === t} onChange={() => { setV({ ...v, type: t }); setErrors({}) }} />
                  {t === "bank" ? "Bank account" : "Debit card"}
                </label>
              ))}
            </div>
          </fieldset>
          <FormField id="po-holder" label="Name on the account" error={errors.holder} className="sm:col-span-2">
            {(a) => <Input {...a} autoComplete="name" className={authInput} value={v.holder} onChange={on("holder")} />}
          </FormField>
          {v.type === "bank" ? (
            <>
              <div className="grid grid-cols-2 gap-4">
                <FormField id="po-transit" label="Transit no." error={errors.transit}>
                  {(a) => <Input {...a} inputMode="numeric" maxLength={5} placeholder="12345" className={authInput} value={v.transit} onChange={on("transit")} />}
                </FormField>
                <FormField id="po-institution" label="Institution no." error={errors.institution}>
                  {(a) => <Input {...a} inputMode="numeric" maxLength={3} placeholder="004" className={authInput} value={v.institution} onChange={on("institution")} />}
                </FormField>
              </div>
              <FormField id="po-account" label="Account number" error={errors.account}>
                {(a) => <Input {...a} inputMode="numeric" maxLength={12} className={authInput} value={v.account} onChange={on("account")} />}
              </FormField>
            </>
          ) : (
            <FormField id="po-card" label="Debit card number" error={errors.card} className="sm:col-span-2">
              {(a) => <Input {...a} inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234" className={authInput} value={v.card} onChange={on("card")} />}
            </FormField>
          )}
          <div className="flex items-center gap-3 sm:col-span-2">
            <Button type="submit" size="lg">Save payout method</Button>
            {me.payoutMethod && <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>}
          </div>
        </form>
      )}
    </section>
  )
}
