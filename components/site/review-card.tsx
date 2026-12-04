import { StarIcon } from "lucide-react"

import type { Review } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

/** One customer review: stars, quote, name + city + date. */
export function ReviewCard({ review, about, className }: { review: Review; about?: string; className?: string }) {
  return (
    <figure className={cn("flex h-full flex-col rounded-3xl border bg-card p-6", className)}>
      <div className="flex gap-0.5 text-rating" role="img" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, i) => (
          <StarIcon key={i} className={cn("size-4", i < review.rating ? "fill-current" : "text-border")} aria-hidden />
        ))}
      </div>
      <blockquote className="mt-4 flex-1 leading-relaxed">&ldquo;{review.text}&rdquo;</blockquote>
      <figcaption className="mt-5 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{review.author}</span> · {review.city}
        {about && <> · hired {about}</>}
        <span className="block text-xs">{new Date(review.date + "T12:00:00").toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric" })}</span>
      </figcaption>
    </figure>
  )
}
