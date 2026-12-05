"use client"

import { CheckCircle2Icon, ClockIcon, EyeIcon, ShieldAlertIcon, UploadCloudIcon, XCircleIcon } from "lucide-react"
import { useRef, useState } from "react"

import { DocThumb, DocViewer } from "@/components/hs/doc-viewer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/kit/ui-patterns/page-header"
import { checkDocFile, DOC_TYPES, makeDocPreview } from "@/lib/doc-file"
import { DOC_KINDS, type DocKind, type DocStatus, type ProviderDoc } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"
import { cn } from "@/lib/utils"

import { PageSkeleton, useMe } from "./provider-gate"

export function Documents() {
  const { me } = useMe()
  if (!me) return <PageSkeleton label="Loading your documents" />
  const docs = me.documents ?? []
  const verified = docs.filter((d) => d.status === "verified").length
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Documents"
        description="We check these before your Verified badge goes live. Only our review team can see them."
        meta={<Badge variant="secondary">{verified} of {DOC_KINDS.length} verified</Badge>}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DOC_KINDS.map((k) => (
          <DocCard key={k.id} providerId={me.id} kind={k} doc={docs.find((d) => d.kind === k.id)} />
        ))}
      </div>
      <p className="text-sm text-muted-foreground">Demo: a small copy of each file is saved in this browser so the review team can look at it. Real files will be stored in a private, secure bucket once the backend is connected.</p>
    </div>
  )
}

function DocCard({ providerId, kind, doc }: { providerId: string; kind: (typeof DOC_KINDS)[number]; doc?: ProviderDoc }) {
  const [drag, setDrag] = useState(false)
  const [error, setError] = useState("")
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState(false)
  const [viewing, setViewing] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  async function take(file: File | undefined) {
    if (!file) return
    const problem = checkDocFile(file)
    setError(problem ?? "")
    setNote("")
    if (problem) return
    setBusy(true)
    const previewUrl = await makeDocPreview(file)
    const base = { kind: kind.id as DocKind, fileName: file.name, size: file.size }
    try {
      useHS.getState().uploadDoc(providerId, { ...base, previewUrl })
    } catch {
      // Browser storage is full: keep the upload, drop the preview.
      useHS.getState().uploadDoc(providerId, base)
      setNote("Uploaded, but this browser has no room left for a preview.")
    }
    if (!previewUrl) setNote("Uploaded. This file is too big to preview in the demo (PDFs up to 1 MB).")
    setBusy(false)
  }

  const canUpload = !doc || doc.status === "rejected" || doc.status === "pending"
  return (
    <section aria-labelledby={`doc-${kind.id}`} className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id={`doc-${kind.id}`} className="font-semibold">{kind.label}</h2>
          <p className="text-sm text-muted-foreground">{kind.hint}</p>
        </div>
        {doc ? <DocBadge status={doc.status} /> : <Badge variant="outline">Missing</Badge>}
      </div>

      {doc && (
        <div className="flex items-center gap-3 rounded-lg bg-muted/60 p-3">
          <DocThumb doc={doc} className="bg-background" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium">{doc.fileName}</p>
            <p className="text-muted-foreground">{formatSize(doc.size)} · uploaded {new Date(doc.uploadedAt).toLocaleDateString("en-CA", { month: "short", day: "numeric" })}</p>
          </div>
          <Button type="button" size="icon-sm" variant="ghost" onClick={() => setViewing(true)} aria-label={`View ${kind.label}`} title="View file">
            <EyeIcon aria-hidden />
          </Button>
        </div>
      )}
      <DocViewer open={viewing} onOpenChange={setViewing} doc={doc ?? null} title={kind.label} description={doc?.fileName} />

      {doc?.status === "rejected" && doc.reason && (
        <p className="flex gap-2 rounded-lg bg-destructive/8 p-3 text-sm">
          <ShieldAlertIcon className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
          <span><b>Why it was rejected:</b> {doc.reason}</span>
        </p>
      )}

      {canUpload && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); take(e.dataTransfer.files[0]) }}
          className={cn("mt-auto flex flex-col items-center gap-2 rounded-lg border-2 border-dashed p-5 text-center transition-colors", drag ? "border-primary bg-primary/8" : "border-border")}
        >
          <UploadCloudIcon className="size-6 text-muted-foreground" aria-hidden />
          <p className="text-sm">
            <span className="hidden md:inline">Drag a file here, or </span>
            <Button type="button" variant="link" className="h-auto p-0 align-baseline" disabled={busy} onClick={() => input.current?.click()}>
              {busy ? "Saving…" : doc ? "upload a new file" : "choose a file"}
            </Button>
          </p>
          <p className="text-xs text-muted-foreground">PDF, JPG, PNG or WebP · up to 10 MB</p>
          <input ref={input} type="file" accept={DOC_TYPES.join(",")} className="sr-only" aria-label={`Upload ${kind.label}`} onChange={(e) => { take(e.target.files?.[0]); e.target.value = "" }} />
        </div>
      )}
      {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
      {note && <p role="status" className="text-sm text-muted-foreground">{note}</p>}
    </section>
  )
}

export function DocBadge({ status }: { status: DocStatus }) {
  if (status === "verified")
    return <Badge className="bg-success/12 text-success"><CheckCircle2Icon aria-hidden /> Verified</Badge>
  if (status === "rejected")
    return <Badge variant="destructive"><XCircleIcon aria-hidden /> Rejected</Badge>
  return <Badge variant="outline" className="border-warning/50 text-warning-foreground dark:text-warning"><ClockIcon aria-hidden /> Pending</Badge>
}

const formatSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`)
