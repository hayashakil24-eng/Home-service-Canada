"use client"

import "./globals.css"

import { resetDemoData } from "@/lib/reset-demo"

/** Last safety net, when even the main layout crashes. Kept plain: no providers are available here. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en-CA">
      <body className="grid min-h-svh place-items-center bg-background p-6 text-foreground">
        <main className="max-w-md text-center">
          <h1 className="text-3xl font-light tracking-tight">Something went wrong</h1>
          <p className="mt-3 text-muted-foreground">HomeHelp couldn&apos;t load. Try again, or reset the demo data.</p>
          <div className="mt-6 flex justify-center gap-2">
            <button onClick={reset} className="h-11 rounded-full bg-primary px-5 font-medium text-primary-foreground">Try again</button>
            <button
              onClick={() => {
                resetDemoData()
                window.location.assign("/")
              }}
              className="h-11 rounded-full border px-5 font-medium"
            >
              Reset demo data
            </button>
          </div>
        </main>
      </body>
    </html>
  )
}
