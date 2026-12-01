"use client"

import { CheckIcon, InboxIcon, XIcon } from "lucide-react"
import { useEffect, useState } from "react"

import {
  StatusBadge,
  UrgentBadge,
  VerificationBadge,
} from "@/components/hs/bits"
import { SkeletonRows } from "@/components/hs/skeleton-rows"
import { Button } from "@/components/ui/button"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import {
  cad,
  DAYS,
  formatHour,
  NEXT_STATUS,
  STATUS_LABEL,
  type Day,
  type WorkingHours,
} from "@/lib/hs-data"
import { useHS, useLoaded } from "@/lib/hs-store"

/** Demo: the signed-in provider is always Liam (p1). */
const ME = "p1"
const HOURS = Array.from({ length: 17 }, (_, i) => i + 6) // 6 AM – 10 PM

export function ProviderDashboard() {
  const loaded = useLoaded()
  const me = useHS((s) => s.providers.find((p) => p.id === ME))!
  const bookings = useHS((s) => s.bookings)
  const jobs = bookings.filter((b) => b.providerId === ME)
  const setStatus = useHS((s) => s.setStatus)

  const pending = jobs.filter((j) => j.status === "pending").length
  const earned = jobs
    .filter((j) => j.status === "completed")
    .reduce((sum, j) => sum + j.total, 0)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Welcome back, ${me.name.split(" ")[0]}`}
        description="Manage your jobs, hours and public profile."
        meta={<VerificationBadge value={me.verification} />}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="New requests" value={loaded ? String(pending) : null} />
        <Stat
          label="Upcoming jobs"
          value={
            loaded
              ? String(
                  jobs.filter(
                    (j) => j.status === "accepted" || j.status === "in_progress"
                  ).length
                )
              : null
          }
        />
        <Stat label="Earned (completed)" value={loaded ? cad(earned) : null} />
      </div>

      <Tabs defaultValue="jobs">
        <TabsList>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="hours">Working hours</TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        <TabsContent value="jobs" className="mt-4">
          <div className="overflow-hidden rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>When</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!loaded ? (
                  <SkeletonRows cols={5} />
                ) : jobs.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-12 text-center text-muted-foreground"
                    >
                      <InboxIcon className="mx-auto mb-2 size-8" aria-hidden />
                      No jobs yet. New bookings appear here.
                    </TableCell>
                  </TableRow>
                ) : (
                  jobs.map((j) => {
                    const next = NEXT_STATUS[j.status]
                    return (
                      <TableRow key={j.id}>
                        <TableCell>
                          <div className="font-medium">{j.customerName}</div>
                          <div className="text-xs text-muted-foreground">
                            #{j.id} · {j.postal}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-2">
                            {j.date} · {formatHour(j.hour)}
                            {j.urgent && <UrgentBadge />}
                          </div>
                        </TableCell>
                        <TableCell>{cad(j.total)}</TableCell>
                        <TableCell>
                          <StatusBadge status={j.status} />
                        </TableCell>
                        <TableCell className="text-right">
                          {j.status === "pending" ? (
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setStatus(j.id, "declined")}
                              >
                                <XIcon /> Decline
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => setStatus(j.id, "accepted")}
                              >
                                <CheckIcon /> Accept
                              </Button>
                            </div>
                          ) : next ? (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => setStatus(j.id, next)}
                            >
                              Mark {STATUS_LABEL[next].toLowerCase()}
                            </Button>
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              —
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="hours" className="mt-4">
          {loaded ? (
            <HoursEditor key={JSON.stringify(me.hours)} initial={me.hours} />
          ) : (
            <Skeleton className="h-96 rounded-xl" />
          )}
        </TabsContent>

        <TabsContent value="profile" className="mt-4">
          {loaded ? (
            <ProfileEditor key={me.hourlyRate + me.bio} />
          ) : (
            <Skeleton className="h-72 rounded-xl" />
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      {value === null ? (
        <Skeleton className="mt-2 h-8 w-20" />
      ) : (
        <p className="mt-1 font-heading text-3xl font-bold">{value}</p>
      )}
    </div>
  )
}

function useSaved() {
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    if (!saved) return
    const t = setTimeout(() => setSaved(false), 2000)
    return () => clearTimeout(t)
  }, [saved])
  return [saved, () => setSaved(true)] as const
}

function HoursEditor({ initial }: { initial: WorkingHours }) {
  const update = useHS((s) => s.updateProvider)
  const [hours, setHours] = useState(initial)
  const [saved, markSaved] = useSaved()
  const set = (d: Day, patch: Partial<WorkingHours[Day]>) =>
    setHours((h) => ({ ...h, [d]: { ...h[d], ...patch } }))
  const invalid = DAYS.some(
    (d) => hours[d.id].on && hours[d.id].end <= hours[d.id].start
  )

  return (
    <div className="rounded-xl border bg-card p-5">
      <ul className="divide-y">
        {DAYS.map((d) => {
          const h = hours[d.id]
          return (
            <li key={d.id} className="flex flex-wrap items-center gap-4 py-3">
              <label className="flex w-36 items-center gap-3 font-medium">
                <Switch
                  checked={h.on}
                  onCheckedChange={(on) => set(d.id, { on })}
                />
                {d.label}
              </label>
              {h.on ? (
                <div className="flex items-center gap-2 text-sm">
                  <NativeSelect
                    aria-label={`${d.label} start`}
                    value={h.start}
                    onChange={(e) =>
                      set(d.id, { start: Number(e.target.value) })
                    }
                  >
                    {HOURS.map((x) => (
                      <NativeSelectOption key={x} value={x}>
                        {formatHour(x)}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  to
                  <NativeSelect
                    aria-label={`${d.label} end`}
                    value={h.end}
                    onChange={(e) => set(d.id, { end: Number(e.target.value) })}
                  >
                    {HOURS.map((x) => (
                      <NativeSelectOption key={x} value={x}>
                        {formatHour(x)}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {h.end <= h.start && (
                    <span className="font-medium text-destructive">
                      End must be after start
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-sm text-muted-foreground">
                  Unavailable
                </span>
              )}
            </li>
          )
        })}
      </ul>
      <div className="mt-4 flex items-center gap-3">
        <Button
          disabled={invalid}
          onClick={() => {
            update(ME, { hours })
            markSaved()
          }}
        >
          Save hours
        </Button>
        {saved && (
          <span className="text-sm font-medium text-success">
            Saved. Customers now see your new slots.
          </span>
        )}
      </div>
    </div>
  )
}

function ProfileEditor() {
  const me = useHS((s) => s.providers.find((p) => p.id === ME))!
  const update = useHS((s) => s.updateProvider)
  const [rate, setRate] = useState(String(me.hourlyRate))
  const [bio, setBio] = useState(me.bio)
  const [saved, markSaved] = useSaved()
  const rateNum = Number(rate)
  const rateOk = Number.isFinite(rateNum) && rateNum >= 20 && rateNum <= 500
  const field =
    "mt-2 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

  return (
    <div className="grid max-w-xl gap-5 rounded-xl border bg-card p-5">
      <label className="text-sm font-semibold">
        Hourly rate (CAD)
        <input
          type="number"
          inputMode="decimal"
          min={20}
          max={500}
          value={rate}
          onChange={(e) => setRate(e.target.value)}
          aria-invalid={!rateOk}
          className={`${field} h-10`}
        />
        {!rateOk && (
          <span className="mt-1 block text-sm font-medium text-destructive">
            Enter a rate between $20 and $500.
          </span>
        )}
      </label>
      <label className="text-sm font-semibold">
        About you
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          maxLength={300}
          className={`${field} py-2`}
        />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">
          {bio.length}/300
        </span>
      </label>
      <div className="flex items-center gap-3">
        <Button
          disabled={!rateOk || bio.trim().length < 10}
          onClick={() => {
            update(ME, { hourlyRate: rateNum, bio: bio.trim() })
            markSaved()
          }}
        >
          Save profile
        </Button>
        {saved && (
          <span className="text-sm font-medium text-success">
            Profile updated.
          </span>
        )}
      </div>
    </div>
  )
}
