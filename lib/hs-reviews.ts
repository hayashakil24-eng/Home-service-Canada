// Sample reviews for the demo (fictional customers). Real reviews come from completed jobs.
import { SEED_PROVIDERS, type Review, type ServiceId, toISODate } from "./hs-data"

const TEXT: Record<ServiceId, string[]> = {
  electrical: [
    "Explained exactly what was wrong with the panel before touching anything. Tidy work and fair price.",
    "Installed six pot lights in the living room in one afternoon. Patched every hole. Looks amazing.",
    "Came the same evening when half the house lost power. Calm, quick and safe.",
  ],
  plumbing: [
    "Found the leak behind the vanity in ten minutes. No mess, clear quote, done in an hour.",
    "Our water heater died on a Sunday. New one installed by Monday morning.",
    "Unclogged the kitchen drain and showed us how to avoid it next time. Very friendly.",
  ],
  cleaning: [
    "Our condo has never looked this good. Even the oven and inside the fridge.",
    "Move-out clean was spotless. We got our full deposit back.",
    "On time every two weeks and remembers how we like things. Highly recommend.",
  ],
  handyman: [
    "Mounted our TV, hid the cables in the wall and assembled two dressers. Super efficient.",
    "Fixed a sticking door and patched drywall. You can't tell where the hole was.",
    "Showed up with every tool needed and finished our whole list in one visit.",
  ],
  "snow-removal": [
    "Driveway was clear before 7am after a big storm. Salted the steps too.",
    "Reliable all season. Never had to text to remind them.",
    "Fast, careful around the garden beds, and good value.",
  ],
}
const AUTHORS = [
  ["Sarah K.", "Toronto, ON"], ["Daniel M.", "Ottawa, ON"], ["Ayesha R.", "Mississauga, ON"], ["Tom B.", "Calgary, AB"],
  ["Mélanie G.", "Montréal, QC"], ["Ravi P.", "Vancouver, BC"], ["Grace L.", "Edmonton, AB"], ["Omar H.", "Winnipeg, MB"],
] as const

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toISODate(d)
}

export const SEED_REVIEWS: Review[] = SEED_PROVIDERS.filter((p) => p.reviewCount > 0).flatMap((p, i) =>
  TEXT[p.serviceId].map((text, j) => {
    const [author, city] = AUTHORS[(i * 3 + j) % AUTHORS.length]
    return { id: `r-${p.id}-${j}`, providerId: p.id, author, city, rating: j === 2 && p.rating < 4.7 ? 4 : 5, text, date: daysAgo(4 + j * 11 + i) }
  })
)

// The demo customer's own review of booking b0903, so /jobs/b0903 shows "Your review".
SEED_REVIEWS.unshift({ id: "r-emma-b0903", providerId: "p2", bookingId: "b0903", author: "Emma B.", city: "Mississauga, ON", rating: 5, text: "Priya fixed our slow kitchen drain in under an hour and showed me how to keep it clear. Very professional.", date: daysAgo(5) })
