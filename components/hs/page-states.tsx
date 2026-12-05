"use client"

import { useEffect } from "react"
import { AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { resetDemoData } from "@/lib/reset-demo"

/** Generic page placeholder used by loading.tsx: a title, a line of text and a few cards. */
export function PageSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6"
      aria-busy="true"
      aria-label="Loading page"
    >
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-3 h-5 w-80 max-w-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

/** Error box shown inside the layout (header / sidebar stay on screen). Used by error.tsx. */
export function PageError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div
      className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-20 text-center"
      role="alert"
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden />
      </div>
      <h1 className="mt-5 font-heading text-2xl font-semibold">
        Something went wrong
      </h1>
      <p className="mt-2 text-muted-foreground">
        This page hit a problem. Try again. If it keeps happening, resetting the
        demo data usually fixes it.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button
          variant="outline"
          onClick={() => {
            resetDemoData()
            window.location.assign("/")
          }}
        >
          Reset demo data
        </Button>
      </div>
    </div>
  )
}
