"use client"

import { useState } from "react"

import { AdminLoad } from "@/components/admin/admin-ui"
import { SavedNote } from "@/components/provider/provider-gate"
import { useFlash } from "@/components/provider/use-flash"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { cad, DEFAULT_SETTINGS, type Settings } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"

/** Checks a percent field. Returns an error message, or null if it's fine. */
export function checkPercent(
  raw: string,
  min: number,
  max: number
): string | null {
  const n = Number(raw)
  if (raw.trim() === "" || !Number.isFinite(n)) return "Enter a number."
  if (n < min || n > max) return `Use a number from ${min} to ${max}.`
  return null
}

export function AdminSettings() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Settings"
        description="Fees used across the whole site. Changes apply to new bookings right away."
      />
      <AdminLoad label="Loading settings">{() => <SettingsForm />}</AdminLoad>
    </div>
  )
}

function SettingsForm() {
  const settings = useHS((s) => s.settings)
  const update = useHS((s) => s.updateSettings)
  const [fee, setFee] = useState(String(Math.round(settings.platformFee * 100)))
  const [urgent, setUrgent] = useState(
    String(Math.round(settings.urgentFee * 100))
  )
  const [errors, setErrors] = useState<{ fee?: string; urgent?: string }>({})
  const [saved, flash] = useFlash()

  function save(next?: Settings) {
    if (next) {
      setFee(String(next.platformFee * 100))
      setUrgent(String(next.urgentFee * 100))
      update(next)
      setErrors({})
      return flash()
    }
    const e = {
      fee: checkPercent(fee, 0, 30) ?? undefined,
      urgent: checkPercent(urgent, 0, 100) ?? undefined,
    }
    setErrors(e)
    if (e.fee || e.urgent) return
    update({ platformFee: Number(fee) / 100, urgentFee: Number(urgent) / 100 })
    flash()
  }

  const feeN = Number(fee) || 0
  const urgentN = Number(urgent) || 0
  const changed =
    Number(fee) !== Math.round(settings.platformFee * 100) ||
    Number(urgent) !== Math.round(settings.urgentFee * 100)

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
      className="flex max-w-2xl flex-col gap-6"
    >
      <Field
        id="fee"
        label="Platform fee"
        hint="HomeHelp's share of every completed job."
        error={errors.fee}
        value={fee}
        onChange={setFee}
      >
        Example: on a {cad(100)} job the pro keeps{" "}
        <b>{cad(100 - Math.min(Math.max(feeN, 0), 100))}</b> and HomeHelp gets{" "}
        <b>{cad(Math.min(Math.max(feeN, 0), 100))}</b>.
      </Field>
      <Field
        id="urgent"
        label="Same-Day Urgent fee"
        hint="Extra charge when a customer books for today."
        error={errors.urgent}
        value={urgent}
        onChange={setUrgent}
      >
        Example: a pro charging {cad(100)}/hr asks for a{" "}
        <b>{cad(100 * (1 + Math.max(urgentN, 0) / 100))}</b> urgent deposit.
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={!changed}>
          Save settings
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => save(DEFAULT_SETTINGS)}
        >
          Back to defaults ({DEFAULT_SETTINGS.platformFee * 100}% and{" "}
          {DEFAULT_SETTINGS.urgentFee * 100}%)
        </Button>
        <SavedNote show={saved}>Saved. New prices are live.</SavedNote>
      </div>
    </form>
  )
}

function Field({
  id,
  label,
  hint,
  error,
  value,
  onChange,
  children,
}: {
  id: string
  label: string
  hint: string
  error?: string
  value: string
  onChange: (v: string) => void
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        {hint}
      </p>
      <div className="mt-3 flex items-center gap-2">
        <Input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={`${id}-hint ${error ? `${id}-error` : `${id}-example`}`}
          className="h-11 w-24 text-lg tabular-nums"
        />
        <span className="text-lg text-muted-foreground">%</span>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : (
        <p
          id={`${id}-example`}
          className="mt-3 rounded-lg bg-muted px-3 py-2 text-sm"
        >
          {children}
        </p>
      )}
    </div>
  )
}
