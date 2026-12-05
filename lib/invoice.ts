import type { Transaction } from "./billing-store"
import { cad, toISODate } from "./hs-data"

/** e.g. HH-20261205-H09PT. Uses the local date, so it matches the date printed on the invoice. */
export const invoiceNumber = (tx: Pick<Transaction, "id" | "at">) =>
  `HH-${toISODate(new Date(tx.at)).replaceAll("-", "")}-${tx.id.slice(-5).toUpperCase()}`

const KIND: Record<Transaction["kind"], string> = {
  deposit: "Booking deposit (1 hour of the pro's rate)",
  job_payment: "Job payment",
  auto_charge: "Automatic charge",
  refund: "Refund of your booking deposit",
}

// Brand colours from globals.css (light mode), as RGB for jsPDF.
type RGB = [number, number, number]
const NAVY: RGB = [15, 29, 50]
const PRIMARY: RGB = [12, 84, 160]
const SKY: RGB = [232, 244, 252]
const SKY_TEXT: RGB = [190, 222, 248]
const YELLOW: RGB = [250, 208, 62]
const MUTED: RGB = [75, 89, 108]
const BORDER: RGB = [217, 227, 234]
const GREEN: RGB = [16, 108, 62]
const GREEN_BG: RGB = [226, 243, 233]

/** Builds a one-page invoice PDF in the browser and downloads it. jsPDF loads only when clicked. */
export async function downloadInvoice(
  tx: Transaction,
  customer: { name: string; email: string }
) {
  const { jsPDF } = await import("jspdf")
  const doc = new jsPDF({ unit: "pt", format: "letter" }) // 612 × 792
  const W = 612
  const L = 48
  const R = W - 48
  const no = invoiceNumber(tx)
  const date = new Date(tx.at).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
  const [what, pro] = tx.description.split(" · ")

  const font = (style: "normal" | "bold", size: number, color: RGB) =>
    doc
      .setFont("helvetica", style)
      .setFontSize(size)
      .setTextColor(...color)
  // jsPDF ignores letter spacing when it aligns text, so we work out the start point ourselves.
  const spaced = (
    text: string,
    x: number,
    y: number,
    space: number,
    align: "left" | "right" | "center" = "left"
  ) => {
    const w = doc.getTextWidth(text) + space * (text.length - 1)
    const start = align === "right" ? x - w : align === "center" ? x - w / 2 : x
    doc.setCharSpace(space).text(text, start, y).setCharSpace(0)
  }
  const label = (
    text: string,
    x: number,
    y: number,
    align: "left" | "right" = "left"
  ) => {
    font("bold", 7.5, MUTED)
    spaced(text.toUpperCase(), x, y, 0.8, align)
  }

  // ── Header band
  doc.setFillColor(...NAVY).rect(0, 0, W, 118, "F")
  doc.setFillColor(...YELLOW).rect(0, 118, W, 4, "F")
  // Logo: a little house in a rounded square
  doc.setFillColor(...SKY_TEXT).roundedRect(L, 40, 36, 36, 9, 9, "F")
  doc.setFillColor(...NAVY).triangle(L + 8, 57, L + 18, 48, L + 28, 57, "F")
  doc.rect(L + 11, 56, 14, 11, "F")
  doc.setFillColor(...SKY_TEXT).rect(L + 16, 61, 4, 6, "F")
  font("bold", 20, [255, 255, 255])
  doc.text("HomeHelp", L + 48, 60)
  font("normal", 20, SKY_TEXT)
  doc.text("Canada", L + 48 + doc.getTextWidth("HomeHelp") + 5, 60)
  font("normal", 9, SKY_TEXT)
  doc.text("Trusted home services across Canada", L + 48, 76)
  font("bold", 22, [255, 255, 255])
  spaced("INVOICE", R, 60, 3, "right")
  font("normal", 9.5, SKY_TEXT)
  doc.text(no, R, 76, { align: "right" })

  // ── Summary strip: 3 facts + PAID stamp
  let y = 160
  const cols = [
    { k: "Invoice date", v: date },
    { k: "Booking", v: `#${tx.bookingId}` },
    { k: "Amount paid", v: `${cad(tx.amount)} CAD` },
  ]
  cols.forEach((c, i) => {
    const x = L + i * 150
    label(c.k, x, y)
    font("bold", 11.5, NAVY)
    doc.text(c.v, x, y + 17)
  })
  doc.setFillColor(...GREEN_BG).roundedRect(R - 66, y - 12, 66, 26, 13, 13, "F")
  font("bold", 10, GREEN)
  spaced("PAID", R - 33, y + 5, 1.5, "center")

  // ── Billed to / Payment
  y = 222
  doc
    .setDrawColor(...BORDER)
    .setLineWidth(0.75)
    .line(L, y - 18, R, y - 18)
  label("Billed to", L, y)
  font("bold", 11, NAVY)
  doc.text(customer.name, L, y + 17)
  font("normal", 10, MUTED)
  doc.text(customer.email, L, y + 32)
  label("Payment method", L + 300, y)
  font("bold", 11, NAVY)
  doc.text(tx.cardLabel, L + 300, y + 17)
  font("normal", 10, MUTED)
  doc.text(`Charged ${date}`, L + 300, y + 32)

  // ── Line items table
  y = 300
  doc.setFillColor(...SKY).roundedRect(L, y, R - L, 28, 6, 6, "F")
  label("Description", L + 14, y + 18)
  label("Amount", R - 14, y + 18, "right")
  y += 52
  font("bold", 11, NAVY)
  doc.text(pro ? `${what}: ${pro}` : what, L + 14, y)
  doc.text(cad(tx.amount), R - 14, y, { align: "right" })
  font("normal", 9.5, MUTED)
  doc.text(`${KIND[tx.kind]} · Booking #${tx.bookingId}`, L + 14, y + 15)
  y += 34
  doc.setDrawColor(...BORDER).line(L, y, R, y)

  // ── Totals (right side)
  y += 26
  const TL = R - 220
  font("normal", 10, MUTED)
  doc.text("Subtotal", TL, y)
  doc.text(cad(tx.amount), R - 14, y, { align: "right" })
  y += 14
  doc.setFillColor(...NAVY).roundedRect(TL - 14, y, R - TL + 14, 40, 8, 8, "F")
  font("bold", 11, [255, 255, 255])
  doc.text("Total paid (CAD)", TL, y + 25)
  font("bold", 15, YELLOW)
  doc.text(cad(tx.amount), R - 14, y + 26, { align: "right" })

  // ── Note
  y += 84
  doc.setFillColor(...SKY).roundedRect(L, y, R - L, 62, 8, 8, "F")
  doc.setFillColor(...PRIMARY).rect(L, y, 4, 62, "F")
  font("bold", 10, NAVY)
  doc.text("About your deposit", L + 18, y + 22)
  font("normal", 9.5, MUTED)
  doc.text(
    doc.splitTextToSize(
      "The deposit counts toward your final bill. If the pro declines the job, you get it back in full within 5 business days.",
      R - L - 36
    ),
    L + 18,
    y + 38
  )

  // ── Footer
  doc.setDrawColor(...BORDER).line(L, 732, R, 732)
  font("bold", 9.5, NAVY)
  doc.text("Thank you for booking with HomeHelp.", L, 752)
  font("normal", 8.5, MUTED)
  doc.text("Questions about this invoice? help@homehelp.example", L, 766)
  doc.text("Page 1 of 1", R, 766, { align: "right" })

  doc.save(`${no}.pdf`)
}
