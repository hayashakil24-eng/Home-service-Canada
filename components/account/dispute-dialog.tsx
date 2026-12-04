"use client"

import { FlagIcon } from "lucide-react"
import { useState } from "react"

import { authInput, FormField } from "@/components/auth/form-field"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useNotifications } from "@/features/notifications/store"
import { type Booking, DISPUTE_REASONS, type Dispute } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"
import { cn } from "@/lib/utils"

const MIN_DETAILS = 20

/** "Report an issue" for a booking. Saves the dispute on the booking and confirms with a notification. */
export function DisputeDialog({ booking, userId }: { booking: Booking; userId: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<Dispute["reason"] | "">("")
  const [details, setDetails] = useState("")
  const [errors, setErrors] = useState<{ reason?: string; details?: string }>({})
  const [sending, setSending] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const next = {
      reason: reason ? undefined : "Pick what went wrong.",
      details: details.trim().length >= MIN_DETAILS ? undefined : `Tell us a bit more (at least ${MIN_DETAILS} characters).`,
    }
    setErrors(next)
    if (next.reason || next.details || !reason) return
    setSending(true)
    await new Promise((r) => setTimeout(r, 700))
    useHS.getState().openDispute(booking.id, { reason, details: details.trim() })
    if (!useNotifications.persist.hasHydrated()) await useNotifications.persist.rehydrate()
    useNotifications.getState().add({
      userId,
      title: "We got your report",
      body: `Our support team will reply about booking #${booking.id} within 1 business day.`,
      href: `/jobs/${booking.id}`,
      category: "job",
    })
    setSending(false)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !sending && setOpen(o)}>
      <DialogTrigger render={<Button variant="outline" className="h-11 rounded-full px-5" />}>
        <FlagIcon data-icon="inline-start" /> Report an issue
      </DialogTrigger>
      <DialogContent className="gap-0 rounded-3xl p-6 sm:max-w-md sm:p-7">
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-2xl font-light tracking-tight">Report an issue</DialogTitle>
          <DialogDescription>Tell us what happened. A real person from our team will look at it and contact you.</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="mt-6 grid gap-5">
          <FormField id="dispute-reason" label="What went wrong?" error={errors.reason}>
            {(a) => (
              <NativeSelect {...a} className={cn(authInput, "w-full")} value={reason} onChange={(e) => setReason(e.target.value as Dispute["reason"])}>
                <NativeSelectOption value="">Choose a reason</NativeSelectOption>
                {DISPUTE_REASONS.map((r) => (
                  <NativeSelectOption key={r} value={r}>{r}</NativeSelectOption>
                ))}
              </NativeSelect>
            )}
          </FormField>
          <FormField id="dispute-details" label="Details" error={errors.details} hint="Dates, times and what you expected help us sort it out faster.">
            {(a) => (
              <Textarea
                {...a}
                rows={4}
                maxLength={1000}
                className="rounded-xl bg-background px-3.5 py-3 text-[0.95rem]"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
              />
            )}
          </FormField>
          <DialogFooter className="mt-1 gap-2 sm:justify-between">
            <Button type="button" variant="ghost" className="h-11 rounded-full px-5" onClick={() => setOpen(false)} disabled={sending}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" className="h-11 rounded-full px-5" disabled={sending}>
              {sending && <Spinner data-icon="inline-start" />}
              Send report
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
