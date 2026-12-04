"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { type Day, DAYS, formatHour, openHours, type Provider, type WorkingHours } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"
import { cn } from "@/lib/utils"

import { PageSkeleton, SavedNote, useMe } from "./provider-gate"
import { useFlash } from "./use-flash"

const GRID_HOURS = Array.from({ length: 16 }, (_, i) => i + 6) // 6 AM – 9 PM starts
const short = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "a" : "p"}`

type Week = Record<Day, { on: boolean; slots: number[] }>

export function Availability() {
  const { me } = useMe()
  if (!me) return <PageSkeleton label="Loading your availability" />
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Availability" description="Turn days on or off, then click the hours customers can book. Each box is a 1-hour start time." />
      <Grid key={me.id} me={me} />
    </div>
  )
}

function toWeek(h: WorkingHours): Week {
  return Object.fromEntries(
    DAYS.map(({ id }) => [id, { on: h[id].on, slots: openHours({ ...h[id], on: true }) }])
  ) as Week
}

function Grid({ me }: { me: Provider }) {
  const [week, setWeek] = useState<Week>(() => toWeek(me.hours))
  const [saved, flash] = useFlash()
  const [dirty, setDirty] = useState(false)

  const change = (d: Day, patch: Partial<Week[Day]>) => {
    setWeek((w) => ({ ...w, [d]: { ...w[d], ...patch } }))
    setDirty(true)
  }
  const toggleSlot = (d: Day, h: number) => {
    const s = week[d].slots
    change(d, { slots: s.includes(h) ? s.filter((x) => x !== h) : [...s, h] })
  }
  const emptyDays = DAYS.filter(({ id }) => week[id].on && week[id].slots.length === 0)
  const total = DAYS.reduce((n, { id }) => n + (week[id].on ? week[id].slots.length : 0), 0)

  function save() {
    const hours = Object.fromEntries(
      DAYS.map(({ id }) => {
        const slots = [...week[id].slots].sort((a, b) => a - b)
        const old = me.hours[id]
        return [id, { on: week[id].on, start: slots[0] ?? old.start, end: slots.length ? slots[slots.length - 1] + 1 : old.end, slots }]
      })
    ) as WorkingHours
    useHS.getState().updateProvider(me.id, { hours })
    setDirty(false)
    flash()
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full min-w-[20rem] border-separate border-spacing-0.5 p-1 text-sm sm:border-spacing-1 sm:p-2">
          <caption className="sr-only">Weekly availability. Each button is one bookable hour.</caption>
          <thead>
            <tr>
              <th scope="col" className="w-8 sm:w-14"><span className="sr-only">Start time</span></th>
              {DAYS.map(({ id, label }) => (
                <th key={id} scope="col" className="pb-2 text-xs font-medium sm:text-sm">
                  <div className="flex flex-col items-center gap-1.5">
                    <span aria-hidden className="sm:hidden">{label.slice(0, 2)}</span>
                    <span className="max-sm:sr-only">{label.slice(0, 3)}</span>
                    <Switch size="sm" checked={week[id].on} onCheckedChange={(on) => change(id, { on })} aria-label={`${label} ${week[id].on ? "on" : "off"}`} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GRID_HOURS.map((h) => (
              <tr key={h}>
                <th scope="row" className="pe-1 text-end text-[0.7rem] font-normal whitespace-nowrap text-muted-foreground sm:text-xs">
                  <span aria-hidden>{short(h)}</span>
                  <span className="sr-only">{formatHour(h)}</span>
                </th>
                {DAYS.map(({ id, label }) => {
                  const on = week[id].on
                  const picked = week[id].slots.includes(h)
                  return (
                    <td key={id} className="p-0">
                      <button
                        type="button"
                        disabled={!on}
                        aria-pressed={on && picked}
                        aria-label={`${label} ${formatHour(h)}`}
                        onClick={() => toggleSlot(id, h)}
                        className={cn(
                          "block h-8 w-full rounded-md border transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                          !on && "cursor-not-allowed border-transparent bg-muted/50",
                          on && picked && "border-primary bg-primary/85 hover:bg-primary",
                          on && !picked && "bg-background hover:border-primary/50 hover:bg-primary/10"
                        )}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><span className="size-4 rounded border border-primary bg-primary/85" aria-hidden /> Bookable</span>
        <span className="flex items-center gap-2"><span className="size-4 rounded border bg-background" aria-hidden /> Not bookable</span>
        <span className="flex items-center gap-2"><span className="size-4 rounded bg-muted/50" aria-hidden /> Day off</span>
        <span className="ms-auto font-medium text-foreground">{total} hours a week</span>
      </div>

      {emptyDays.length > 0 && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {emptyDays.map((d) => d.label).join(", ")} {emptyDays.length > 1 ? "are" : "is"} on but has no hours. Pick some hours or turn the day off.
        </p>
      )}

      <div className="flex items-center gap-4">
        <Button size="lg" disabled={!dirty || emptyDays.length > 0} onClick={save}>Save availability</Button>
        <SavedNote show={saved}>Saved. Customers now see your new times.</SavedNote>
      </div>
    </div>
  )
}
