"use client"

import { useEffect } from "react"

import { Button } from "@/components/ui/button"
import { resetDemoData } from "@/lib/reset-demo"

import { ErrorScreen } from "./errors/error-screen"

/** Shown when a page crashes. "Try again" re-renders it; "Reset demo data" fixes broken saved data. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <ErrorScreen
      code="Oops"
      title="Something went wrong"
      description="This page hit a problem. Try again. If it keeps happening, resetting the demo data usually fixes it."
      actions={
        <>
          <Button size="lg" onClick={reset}>Try again</Button>
          <Button
            size="lg"
            variant="outline"
            className="bg-card"
            onClick={() => {
              resetDemoData()
              window.location.assign("/")
            }}
          >
            Reset demo data
          </Button>
        </>
      }
    />
  )
}
