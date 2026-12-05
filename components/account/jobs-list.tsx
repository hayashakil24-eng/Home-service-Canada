"use client"

import { ArrowRightIcon, BriefcaseIcon, SearchIcon } from "lucide-react"
import Link from "next/link"

import { StatusBadge } from "@/components/hs/bits"
import { ProAvatar } from "@/components/site/pro-avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import { type Booking, formatHour, isActiveJob, serviceOf } from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"

import { AccountShell, ListSkeleton } from "./account-shell"

export function JobsList() {
  return (
    <AccountShell
      title="My jobs"
      description="Every pro you've booked, and where each job is at."
      action={
        <Button variant="cta" className="h-11 px-5" nativeButton={false} render={<Link href="/search" />}>
          <SearchIcon data-icon="inline-start" /> Book a pro
        </Button>
      }
    >
      {(user) => <Jobs userId={user.id} />}
    </AccountShell>
  )
}

function Jobs({ userId }: { userId: string }) {
  const loaded = useLoaded(300)
  const all = useHS((s) => s.bookings)
  const mine = all.filter((b) => b.customerId === userId)
  const active = mine.filter((b) => isActiveJob(b.status))
  const past = mine.filter((b) => !isActiveJob(b.status))

  if (!loaded) return <ListSkeleton label="Loading your jobs" />

  return (
    <Tabs defaultValue={active.length || !past.length ? "active" : "past"}>
      <TabsList>
        <TabsTrigger value="active">Active ({active.length})</TabsTrigger>
        <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="active" className="mt-5">
        <JobCards
          jobs={active}
          empty={{ title: "No active jobs", description: "Find a verified pro near you. Their contact unlocks once you book." }}
        />
      </TabsContent>
      <TabsContent value="past" className="mt-5">
        <JobCards jobs={past} empty={{ title: "No past jobs yet", description: "Completed and declined jobs show up here." }} />
      </TabsContent>
    </Tabs>
  )
}

function JobCards({ jobs, empty }: { jobs: Booking[]; empty: { title: string; description: string } }) {
  const providers = useHS((s) => s.providers)
  if (!jobs.length)
    return (
      <EmptyState
        icon={BriefcaseIcon}
        {...empty}
        className="rounded-3xl border border-dashed py-14"
        action={
          <Button variant="outline" className="h-11 rounded-full px-5" nativeButton={false} render={<Link href="/search" />}>
            Find a pro
          </Button>
        }
      />
    )
  return (
    <ul className="grid grid-cols-1 gap-3">
      {jobs.map((job) => {
        const pro = providers.find((p) => p.id === job.providerId)
        if (!pro) return null
        const date = new Date(`${job.date}T00:00:00`).toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric" })
        return (
          <li key={job.id}>
            <Link
              href={`/jobs/${job.id}`}
              className="group flex items-center gap-4 rounded-3xl border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/40 sm:p-5"
            >
              <ProAvatar provider={pro} className="size-14" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{pro.name}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {serviceOf(pro.serviceId).name} · {date}, {formatHour(job.hour)}
                </p>
                {job.dispute && <p className="mt-1 text-xs font-medium text-destructive">Issue reported</p>}
              </div>
              <StatusBadge status={job.status} />
              <ArrowRightIcon className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
