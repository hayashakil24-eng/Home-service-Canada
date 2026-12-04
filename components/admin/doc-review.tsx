"use client"

import { CheckIcon, FileCheckIcon, FileTextIcon, XIcon } from "lucide-react"
import { useState } from "react"

import { DocBadge } from "@/components/provider/documents"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { useNotifications } from "@/features/notifications/store"
import { EmptyState } from "@/kit/ui-patterns/query-state"
import { useAuth } from "@/lib/auth-store"
import { DOC_KINDS, type DocKind, type DocStatus, type Provider, type ProviderDoc } from "@/lib/hs-data"
import { useHS } from "@/lib/hs-store"

const REASONS = ["The photo is blurry or cut off.", "The document has expired.", "The name doesn't match the account.", "Wrong document type."]

type Row = { provider: Provider; doc: ProviderDoc }

/** Admin: approve or reject the documents pros upload. The pro gets a notification either way. */
export function DocReview() {
  const providers = useHS((s) => s.providers)
  const [rejecting, setRejecting] = useState<Row | null>(null)
  const rows: Row[] = providers
    .flatMap((provider) => (provider.documents ?? []).map((doc) => ({ provider, doc })))
    .sort((a, b) => Number(b.doc.status === "pending") - Number(a.doc.status === "pending") || b.doc.uploadedAt.localeCompare(a.doc.uploadedAt))

  if (!rows.length) return <EmptyState icon={FileCheckIcon} title="No documents yet" description="Documents that pros upload show up here for review." className="rounded-xl border border-dashed py-12" />

  return (
    <>
      <ul className="divide-y rounded-xl border bg-card">
        {rows.map(({ provider, doc }) => (
          <li key={`${provider.id}-${doc.kind}`} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <span className="hidden size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground sm:grid">
              <FileTextIcon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {provider.name} <span className="font-normal text-muted-foreground">· {label(doc.kind)}</span>
              </p>
              <p className="truncate text-sm text-muted-foreground">
                {doc.fileName} · {new Date(doc.uploadedAt).toLocaleDateString("en-CA", { month: "short", day: "numeric" })}
              </p>
              {doc.status === "rejected" && doc.reason && <p className="mt-1 text-xs text-destructive">Reason: {doc.reason}</p>}
            </div>
            <DocBadge status={doc.status} />
            <div className="flex gap-2">
              {doc.status !== "rejected" && (
                <Button size="sm" variant="outline" onClick={() => setRejecting({ provider, doc })}>
                  <XIcon /> Reject
                </Button>
              )}
              {doc.status !== "verified" && (
                <Button size="sm" onClick={() => review(provider, doc.kind, "verified")}>
                  <CheckIcon /> Approve
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      <RejectDialog row={rejecting} onClose={() => setRejecting(null)} />
    </>
  )
}

function RejectDialog({ row, onClose }: { row: Row | null; onClose: () => void }) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  const close = () => { setReason(""); setError(""); onClose() }
  return (
    <Dialog open={!!row} onOpenChange={(o) => !o && close()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject {row && label(row.doc.kind).toLowerCase()}?</DialogTitle>
          <DialogDescription>{row?.provider.name} will see this reason and can upload a new file.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap gap-2">
          {REASONS.map((r) => (
            <Button key={r} type="button" size="sm" variant={reason === r ? "default" : "outline"} onClick={() => { setReason(r); setError("") }}>
              {r}
            </Button>
          ))}
        </div>
        <label htmlFor="reject-reason" className="text-sm font-medium">Reason</label>
        <Textarea id="reject-reason" rows={3} maxLength={200} value={reason} onChange={(e) => { setReason(e.target.value); setError("") }} aria-invalid={!!error} aria-describedby={error ? "reject-error" : undefined} />
        {error && <p id="reject-error" className="text-sm text-destructive">{error}</p>}
        <DialogFooter>
          <Button variant="ghost" onClick={close}>Cancel</Button>
          <Button
            variant="destructive"
            onClick={() => {
              if (reason.trim().length < 5) return setError("Tell the pro why, so they can fix it.")
              if (row) review(row.provider, row.doc.kind, "rejected", reason.trim())
              close()
            }}
          >
            Reject document
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const label = (kind: DocKind) => DOC_KINDS.find((k) => k.id === kind)?.label ?? kind

async function review(provider: Provider, kind: DocKind, status: DocStatus, reason?: string) {
  useHS.getState().reviewDoc(provider.id, kind, status, reason)
  const pro = useAuth.getState().users.find((u) => u.providerId === provider.id)
  if (!pro) return
  if (!useNotifications.persist.hasHydrated()) await useNotifications.persist.rehydrate()
  useNotifications.getState().add({
    userId: pro.id,
    title: status === "verified" ? `${label(kind)} approved` : `${label(kind)} needs a new upload`,
    body: status === "verified" ? "Thanks! This document is verified." : `Reason: ${reason}`,
    href: "/provider/documents",
    category: "job",
  })
}
