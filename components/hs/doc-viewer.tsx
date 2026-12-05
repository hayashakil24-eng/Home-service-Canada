"use client"

import { FileTextIcon, ZoomInIcon, ZoomOutIcon } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { dataUrlToObjectUrl } from "@/lib/doc-file"
import type { ProviderDoc } from "@/lib/hs-data"
import { cn } from "@/lib/utils"

/**
 * Lightbox for one uploaded document: the image (click to zoom), the PDF in a frame,
 * or a "sample document" card for demo docs that have no file. `actions` go in the footer.
 */
export function DocViewer({
  doc,
  title,
  description,
  open,
  onOpenChange,
  actions,
}: {
  doc: ProviderDoc | null
  title: string
  description: React.ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  actions?: React.ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] flex-col sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {doc && <DocBody key={doc.uploadedAt} doc={doc} />}
        {actions && <DialogFooter>{actions}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}

function DocBody({ doc }: { doc: ProviderDoc }) {
  const [zoom, setZoom] = useState(false)
  const url = doc.previewUrl
  const isPdf = url?.startsWith("data:application/pdf")
  // PDFs need a blob: URL; Chrome won't show a data: PDF inside a frame.
  const pdfUrl = useMemo(
    () => (url && isPdf ? dataUrlToObjectUrl(url) : null),
    [url, isPdf]
  )
  useEffect(
    () => () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl)
    },
    [pdfUrl]
  )

  if (!url)
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/40 p-8 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-background text-muted-foreground">
          <FileTextIcon className="size-6" aria-hidden />
        </span>
        <p className="font-medium">{doc.fileName}</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Sample document (demo). There is no real file for the sample accounts.
          Files a pro uploads in this demo show up here.
        </p>
      </div>
    )

  if (pdfUrl)
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-2">
        {/* Phones can't show a PDF inside a page (Android Chrome), so they get a button instead. */}
        <iframe
          src={pdfUrl}
          title={`PDF: ${doc.fileName}`}
          className="hidden h-[65dvh] w-full rounded-xl border bg-muted sm:block"
        />
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-muted/40 p-8 text-center sm:hidden">
          <FileTextIcon className="size-8 text-muted-foreground" aria-hidden />
          <p className="font-medium">{doc.fileName}</p>
          <a href={pdfUrl} target="_blank" rel="noreferrer" className={buttonVariants()}>
            Open PDF
          </a>
        </div>
        <a
          href={pdfUrl}
          target="_blank"
          rel="noreferrer"
          className="hidden self-start text-sm text-primary underline-offset-4 hover:underline sm:inline"
        >
          Open PDF in a new tab
        </a>
      </div>
    )

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div
        className={cn(
          "min-h-0 flex-1 overflow-auto rounded-xl border bg-muted/60",
          zoom ? "cursor-zoom-out" : "grid cursor-zoom-in place-items-center"
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- data: URL from the mock store */}
        <img
          src={url}
          alt={`Uploaded ${doc.fileName}`}
          onClick={() => setZoom((z) => !z)}
          className={
            zoom ? "max-w-none" : "max-h-[60dvh] w-auto object-contain"
          }
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="self-start"
        onClick={() => setZoom((z) => !z)}
      >
        {zoom ? <ZoomOutIcon aria-hidden /> : <ZoomInIcon aria-hidden />}{" "}
        {zoom ? "Fit to screen" : "Zoom to full size"}
      </Button>
    </div>
  )
}

/** Small square thumbnail for a doc row: the image preview, or a file icon. */
export function DocThumb({
  doc,
  className,
}: {
  doc: ProviderDoc
  className?: string
}) {
  if (doc.previewUrl?.startsWith("data:image/"))
    return (
      // eslint-disable-next-line @next/next/no-img-element -- data: URL from the mock store
      <img
        src={doc.previewUrl}
        alt=""
        className={cn("size-12 shrink-0 rounded-md object-cover", className)}
      />
    )
  return (
    <span
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground",
        className
      )}
    >
      <FileTextIcon className="size-5" aria-hidden />
    </span>
  )
}
