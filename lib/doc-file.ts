export const DOC_MAX_SIZE = 10 * 1024 * 1024
export const DOC_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"]

/** Checks a picked document file. Returns an error message, or null if it is OK. */
export function checkDocFile(file: { type: string; size: number }): string | null {
  if (!DOC_TYPES.includes(file.type)) return "Upload a PDF, JPG, PNG or WebP file."
  if (file.size === 0) return "This file is empty."
  if (file.size > DOC_MAX_SIZE) return "The file must be under 10 MB."
  return null
}

/** PDFs bigger than this get no preview: localStorage only holds about 5 MB in total. */
export const PDF_PREVIEW_MAX = 1024 * 1024
/** Longest side of the shrunk image preview, in pixels. */
export const IMAGE_PREVIEW_SIDE = 1200

/** New width/height that fit inside `max` on the longest side (never upscales). */
export function fitSize(width: number, height: number, max = IMAGE_PREVIEW_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

/**
 * Makes a small copy of a document to keep with it (MOCK storage).
 * Images: shrunk to 1200px and saved as JPEG. PDFs: kept as they are if under 1 MB.
 * Returns undefined when no preview can be made.
 */
export async function makeDocPreview(file: File): Promise<string | undefined> {
  try {
    if (file.type === "application/pdf") return file.size <= PDF_PREVIEW_MAX ? await readAsDataUrl(file) : undefined
    const bitmap = await createImageBitmap(file)
    const { width, height } = fitSize(bitmap.width, bitmap.height)
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()
    return canvas.toDataURL("image/jpeg", 0.8)
  } catch {
    return undefined
  }
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = () => reject(r.error)
    r.readAsDataURL(file)
  })
}

/** Turns a data URL into a blob: URL. Browsers block PDFs from data: URLs inside frames. Revoke it when done. */
export function dataUrlToObjectUrl(dataUrl: string) {
  const [head, body] = dataUrl.split(",")
  const type = head.match(/data:([^;]+)/)?.[1] ?? "application/octet-stream"
  const bytes = Uint8Array.from(atob(body), (c) => c.charCodeAt(0))
  return URL.createObjectURL(new Blob([bytes], { type }))
}
