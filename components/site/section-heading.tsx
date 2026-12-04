import { cn } from "@/lib/utils"

/** Small uppercase eyebrow + big light heading + optional text, like the video's section titles. */
export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  as: H = "h2",
  className,
}: {
  eyebrow?: string
  title: React.ReactNode
  text?: React.ReactNode
  align?: "left" | "center"
  as?: "h1" | "h2"
  className?: string
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">{eyebrow}</p>}
      <H className={cn("mt-4 font-light tracking-tight text-balance", H === "h1" ? "text-4xl leading-[1.08] sm:text-6xl" : "text-3xl leading-[1.12] sm:text-5xl")}>{title}</H>
      {text && <p className="mt-5 text-lg leading-relaxed text-muted-foreground">{text}</p>}
    </div>
  )
}

/** Standard page-width wrapper with the site's side padding. */
export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-5 sm:px-8", className)} {...props} />
}
