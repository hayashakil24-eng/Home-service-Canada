"use client"

import {
  ArrowRightIcon,
  FileCheckIcon,
  FlagIcon,
  RotateCcwIcon,
  UserCheckIcon,
} from "lucide-react"
import Link from "next/link"

import { AdminLoad, shortDate } from "@/components/admin/admin-ui"
import { Button } from "@/components/ui/button"
import { Stat } from "@/components/provider/job-offers"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { bookingsPerDay, cad, platformSummary } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"
import { resetDemoData } from "@/lib/reset-demo"

/** Admin home: the money numbers, a 14-day bookings chart and a to-do list. */
export function AdminOverview() {
  const providers = useHS((s) => s.providers)
  const bookings = useHS((s) => s.bookings)
  const fee = useHS((s) => s.settings.platformFee)

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Overview"
        description="How HomeHelp is doing, and what needs your attention today."
        actions={
          <Button variant="outline" onClick={resetDemoData}>
            <RotateCcwIcon /> Reset demo data
          </Button>
        }
      />
      <AdminLoad label="Loading overview">
        {() => {
          const s = platformSummary(bookings, providers, fee)
          const days = bookingsPerDay(bookings, 14)
          const todo = [
            {
              n: s.openDisputes,
              icon: FlagIcon,
              text:
                s.openDisputes === 1
                  ? "customer issue to resolve"
                  : "customer issues to resolve",
              href: "/admin/disputes",
              urgent: true,
            },
            {
              n: s.prosToVerify,
              icon: UserCheckIcon,
              text:
                s.prosToVerify === 1
                  ? "new pro waiting for approval"
                  : "new pros waiting for approval",
              href: "/admin/providers",
            },
            {
              n: s.docsToReview,
              icon: FileCheckIcon,
              text:
                s.docsToReview === 1
                  ? "document to check"
                  : "documents to check",
              href: "/admin/documents",
            },
          ].filter((t) => t.n > 0)
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Stat
                  label="Money booked"
                  value={cad(s.gmv)}
                  hint="All jobs that weren't declined or cancelled"
                />
                <Stat
                  label="HomeHelp revenue"
                  value={cad(s.revenue)}
                  hint={`${Math.round(fee * 100)}% fee on completed jobs`}
                />
                <Stat
                  label="Bookings this week"
                  value={String(s.bookingsThisWeek)}
                  hint="Made in the last 7 days"
                />
                <Stat
                  label="Completion rate"
                  value={
                    s.completionRate === null ? "—" : `${s.completionRate}%`
                  }
                  hint="Finished jobs out of all closed jobs"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
                <section
                  aria-labelledby="chart-title"
                  className="rounded-xl border bg-card p-5"
                >
                  <h2 id="chart-title" className="font-semibold">
                    Bookings per day
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Last 14 days · {days.reduce((n, d) => n + d.count, 0)}{" "}
                    bookings
                  </p>
                  <BarChart days={days} />
                </section>

                <section
                  aria-labelledby="todo-title"
                  className="rounded-xl border bg-card p-5"
                >
                  <h2 id="todo-title" className="font-semibold">
                    Needs your attention
                  </h2>
                  {todo.length === 0 ? (
                    <p className="mt-6 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                      All caught up. Nothing is waiting for you.
                    </p>
                  ) : (
                    <ul className="mt-4 flex flex-col gap-2">
                      {todo.map((t) => (
                        <li key={t.href}>
                          <Link
                            href={t.href}
                            className="group flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                          >
                            <span
                              className={`grid size-9 shrink-0 place-items-center rounded-lg ${t.urgent ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}
                            >
                              <t.icon className="size-4" aria-hidden />
                            </span>
                            <span className="flex-1 text-sm">
                              <b className="tabular-nums">{t.n}</b> {t.text}
                            </span>
                            <ArrowRightIcon
                              className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                              aria-hidden
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </>
          )
        }}
      </AdminLoad>
    </div>
  )
}


/** One series, so one colour and no legend. Each bar shows its number on hover or keyboard focus. */
function BarChart({ days }: { days: { date: string; count: number }[] }) {
  const max = Math.max(1, ...days.map((d) => d.count))
  return (
    <>
      <div className="relative mt-6 h-44" aria-hidden>
        {/* Recessive grid: top line = busiest day */}
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-border" />
        <span className="absolute -top-2.5 start-0 bg-card pe-1 text-[11px] text-muted-foreground">
          {max}
        </span>
        <div className="absolute inset-x-0 bottom-0 border-t border-border" />
        <div className="absolute inset-0 flex items-end gap-[2px]">
          {days.map((d) => (
            <div
              key={d.date}
              className="group relative flex h-full flex-1 items-end justify-center"
            >
              <div
                className="w-full max-w-7 rounded-t-[4px] bg-primary transition-opacity group-hover:opacity-80"
                style={{
                  height: d.count ? `${(d.count / max) * 100}%` : 2,
                  opacity: d.count ? undefined : 0.25,
                }}
              />
              <span className="pointer-events-none absolute bottom-full mb-1 hidden rounded-md bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-md ring-1 ring-border group-hover:block">
                {shortDate(d.date)}: <b>{d.count}</b>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div
        className="mt-2 flex justify-between text-[11px] text-muted-foreground"
        aria-hidden
      >
        <span>{shortDate(days[0].date)}</span>
        <span>Today</span>
      </div>
      <table className="sr-only">
        <caption>Bookings per day, last 14 days</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <th scope="row">{shortDate(d.date)}</th>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
