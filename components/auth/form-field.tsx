"use client"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { cn } from "@/lib/utils"

/**
 * Label + control + hint/error, wired for screen readers (aria-invalid, aria-describedby).
 * Pass the control as a render function so it receives the ids it needs.
 */
export function FormField({
  id,
  label,
  optional,
  hint,
  error,
  className,
  children,
}: {
  id: string
  label: React.ReactNode
  optional?: boolean
  hint?: React.ReactNode
  error?: string
  className?: string
  children: (a11y: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => React.ReactNode
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <Field data-invalid={!!error || undefined} className={cn("gap-2", className)}>
      <FieldLabel htmlFor={id} className="text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </FieldLabel>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {error ? <FieldError id={`${id}-error`}>{error}</FieldError> : hint ? <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription> : null}
    </Field>
  )
}

/** Taller, rounder inputs for the public site (the dashboard keeps the compact h-9). */
export const authInput = "h-11 rounded-xl bg-background px-3.5 text-[0.95rem]"
