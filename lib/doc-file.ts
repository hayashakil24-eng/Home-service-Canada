export const DOC_MAX_SIZE = 10 * 1024 * 1024
export const DOC_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"]

/** Checks a picked document file. Returns an error message, or null if it is OK. */
export function checkDocFile(file: { type: string; size: number }): string | null {
  if (!DOC_TYPES.includes(file.type)) return "Upload a PDF, JPG, PNG or WebP file."
  if (file.size === 0) return "This file is empty."
  if (file.size > DOC_MAX_SIZE) return "The file must be under 10 MB."
  return null
}
