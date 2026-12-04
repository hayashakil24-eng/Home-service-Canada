"use client"

import { CheckCircle2Icon, StarIcon } from "lucide-react"
import { useState } from "react"

import { FormField } from "@/components/auth/form-field"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type { Booking, Provider } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"
import { cn } from "@/lib/utils"

const WORDS = ["", "Poor", "Fair", "Good", "Great", "Excellent"]

/** Stars + text after a completed job. One review per booking; it shows on the pro's public page. */
export function ReviewForm({ booking, provider, author }: { booking: Booking; provider: Provider; author: string }) {
  const existing = useHS((s) => s.reviews.find((r) => r.bookingId === booking.id))
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [text, setText] = useState("")
  const [errors, setErrors] = useState<{ rating?: string; text?: string }>({})
  const first = provider.name.split(" ")[0]

  if (existing)
    return (
      <div className="flex gap-3 rounded-2xl bg-success/8 p-4" role="status">
        <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
        <div className="text-sm">
          <p className="font-medium">Thanks! Your {existing.rating}-star review is live on {first}&apos;s profile.</p>
          <p className="mt-1 text-muted-foreground">&ldquo;{existing.text}&rdquo;</p>
        </div>
      </div>
    )

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const next = {
      rating: rating ? undefined : "Pick a star rating.",
      text: text.trim().length >= 10 ? undefined : "Write at least a short sentence (10 characters).",
    }
    setErrors(next)
    if (next.rating || next.text) return
    // Show "Emma B." publicly, never the full name.
    const [firstName, last = ""] = author.split(" ")
    useHS.getState().addReview({
      providerId: provider.id,
      bookingId: booking.id,
      author: `${firstName} ${last.charAt(0)}${last ? "." : ""}`.trim(),
      city: provider.city,
      rating,
      text: text.trim(),
    })
  }

  const shown = hover || rating
  return (
    <form noValidate onSubmit={submit} className="grid gap-5">
      <fieldset>
        <legend className="text-sm font-medium">How did {first} do?</legend>
        <div className="mt-2 flex items-center gap-1" role="radiogroup" aria-label="Rating" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}, ${WORDS[n]}`}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className="grid size-11 place-items-center rounded-full transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <StarIcon className={cn("size-7", n <= shown ? "fill-rating text-rating" : "text-border")} aria-hidden />
            </button>
          ))}
          <span className="ms-2 text-sm text-muted-foreground" aria-live="polite">{WORDS[shown]}</span>
        </div>
        {errors.rating && <p className="mt-1 text-sm text-destructive">{errors.rating}</p>}
      </fieldset>
      <FormField id="review-text" label="Your review" error={errors.text} hint="Shown on their public profile with your first name and last initial.">
        {(a) => (
          <Textarea
            {...a}
            rows={4}
            maxLength={600}
            placeholder="On time, tidy, and fixed the leak in under an hour."
            className="rounded-xl bg-background px-3.5 py-3 text-[0.95rem]"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        )}
      </FormField>
      <Button type="submit" variant="cta" size="xl" className="justify-self-start">
        Post review
      </Button>
    </form>
  )
}
