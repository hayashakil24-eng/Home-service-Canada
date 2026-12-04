"use client"

import { CameraIcon, CheckIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { authInput, FormField } from "@/components/auth/form-field"
import { ProAvatar } from "@/components/site/pro-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { depositFor, type Provider, SERVICES, type ServiceId } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"
import { cn } from "@/lib/utils"

import { PageSkeleton, SavedNote, useMe } from "./provider-gate"
import { useFlash } from "./use-flash"

const MAX_PHOTO = 5 * 1024 * 1024
const RATE_MIN = 20
const RATE_MAX = 300

export function ProfileRates() {
  const { me } = useMe()
  if (!me) return <PageSkeleton label="Loading your profile" />
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Profile & rates" description="What customers see on your public page." />
      <ProfileForm key={me.id} me={me} />
    </div>
  )
}

function ProfileForm({ me }: { me: Provider }) {
  const [services, setServices] = useState<ServiceId[]>(me.services ?? [me.serviceId])
  const [main, setMain] = useState<ServiceId>(me.serviceId)
  const [rate, setRate] = useState(String(me.hourlyRate))
  const [bio, setBio] = useState(me.bio)
  const [photo, setPhoto] = useState<{ name: string; url: string } | null>(null)
  const [photoError, setPhotoError] = useState("")
  const [errors, setErrors] = useState<{ services?: string; rate?: string; bio?: string }>({})
  const [saved, flash] = useFlash()
  const fileRef = useRef<HTMLInputElement>(null)

  // Free the preview's memory when it changes or the page closes.
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url) }, [photo])

  function toggle(id: ServiceId) {
    const next = services.includes(id) ? services.filter((s) => s !== id) : [...services, id]
    setServices(next)
    if (!next.includes(main) && next[0]) setMain(next[0])
  }

  function pickPhoto(file: File | undefined) {
    if (!file) return
    if (!file.type.startsWith("image/")) return setPhotoError("Pick an image file (JPG, PNG or WebP).")
    if (file.size > MAX_PHOTO) return setPhotoError("The photo must be under 5 MB.")
    setPhotoError("")
    setPhoto({ name: file.name, url: URL.createObjectURL(file) })
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const r = Number(rate)
    const next = {
      services: services.length ? undefined : "Pick at least one service.",
      rate: Number.isFinite(r) && r >= RATE_MIN && r <= RATE_MAX ? undefined : `Enter a rate between $${RATE_MIN} and $${RATE_MAX}.`,
      bio: bio.trim().length >= 20 ? undefined : "Write at least 20 characters about your work.",
    }
    setErrors(next)
    if (next.services || next.rate || next.bio) return
    useHS.getState().updateProvider(me.id, {
      services,
      serviceId: main,
      hourlyRate: Math.round(r),
      bio: bio.trim(),
      ...(photo ? { photoName: photo.name } : {}),
    })
    flash()
  }

  const rateNum = Number(rate)
  return (
    <form noValidate onSubmit={submit} className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <section aria-labelledby="photo-title" className="flex flex-col items-center gap-4 self-start rounded-xl border bg-card p-6 text-center">
        <h2 id="photo-title" className="sr-only">Profile photo</h2>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local preview (blob: URL), next/image can't load it
          <img src={photo.url} alt="New profile photo preview" className="size-28 rounded-full object-cover ring-4 ring-muted" />
        ) : (
          <ProAvatar provider={me} className="size-28 ring-4 ring-muted" />
        )}
        <div>
          <p className="font-semibold">{me.name}</p>
          <p className="text-sm text-muted-foreground">{photo ? photo.name : me.photoName ?? "Your current photo"}</p>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="sr-only" id="photo-input" onChange={(e) => pickPhoto(e.target.files?.[0])} />
        <Button type="button" variant="outline" className="w-full" onClick={() => fileRef.current?.click()}>
          <CameraIcon data-icon="inline-start" /> Change photo
        </Button>
        <p className={cn("text-xs", photoError ? "font-medium text-destructive" : "text-muted-foreground")} role={photoError ? "alert" : undefined}>
          {photoError || "A clear, friendly face photo gets more bookings. JPG or PNG, up to 5 MB."}
        </p>
      </section>

      <div className="grid gap-6 rounded-xl border bg-card p-6">
        <fieldset>
          <legend className="text-sm font-medium">Services you offer</legend>
          <p className="mt-1 text-sm text-muted-foreground">Pick all that apply, then choose your main one. It shows on your card.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {SERVICES.map((s) => {
              const on = services.includes(s.id)
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(s.id)}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    on ? "border-primary bg-primary text-primary-foreground" : "hover:border-primary/40 hover:bg-muted"
                  )}
                >
                  {on && <CheckIcon className="size-4" aria-hidden />} {s.name}
                </button>
              )
            })}
          </div>
          {errors.services && <p className="mt-2 text-sm text-destructive" role="alert">{errors.services}</p>}
          {services.length > 1 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Main service:</span>
              {services.map((id) => (
                <label key={id} className={cn("inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5", main === id && "border-primary bg-primary/8")}>
                  <input type="radio" name="main-service" className="accent-primary" checked={main === id} onChange={() => setMain(id)} />
                  {SERVICES.find((s) => s.id === id)?.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <FormField id="rate" label="Hourly rate (CAD)" error={errors.rate} hint={Number.isFinite(rateNum) && rateNum > 0 ? `Customers pay a ${depositFor({ hourlyRate: rateNum }).toLocaleString("en-CA", { style: "currency", currency: "CAD" })} deposit (one hour) to book you.` : undefined}>
          {(a) => (
            <div className="relative max-w-48">
              <span className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
              <Input {...a} type="number" inputMode="decimal" min={RATE_MIN} max={RATE_MAX} className={cn(authInput, "ps-7")} value={rate} onChange={(e) => setRate(e.target.value)} />
            </div>
          )}
        </FormField>

        <FormField id="bio" label="About you" error={errors.bio} hint={`${bio.length}/300 · Your experience, what you're best at, and the areas you cover.`}>
          {(a) => <Textarea {...a} rows={5} maxLength={300} className="rounded-xl bg-background px-3.5 py-3 text-[0.95rem]" value={bio} onChange={(e) => setBio(e.target.value)} />}
        </FormField>

        <div className="flex items-center gap-4">
          <Button type="submit" size="lg">Save profile</Button>
          <SavedNote show={saved}>Saved. Your public page is updated.</SavedNote>
        </div>
      </div>
    </form>
  )
}
