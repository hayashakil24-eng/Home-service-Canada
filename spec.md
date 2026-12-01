# Spec — HomeHelp Canada (frontend demo)

## 1. Goal
A clickable frontend demo of an on-demand home services marketplace for Canada, with fake data, built in ~1 hour.

## 2. Features (MVP)
1. **Landing page** — hero + Canadian postal code input (validated, e.g. `M5V 2T6`) + service category picker (Plumbing, Electrical, Cleaning, Handyman).
2. **Provider list** (`/search?postal=&service=`) — cards with name, photo/initials, hourly rate (CAD), star rating, "Verified" badge, distance; sort by price / rating.
3. **Provider detail + booking** (`/providers/[id]`) — next 7 days, time slots (cal.com style), "Same-Day Urgent" toggle (+25% rate), confirm → success screen.
4. **Provider Dashboard** (`/provider`) — edit profile (bio, rate), set working hours per weekday, job list with status: Pending → Accepted → In Progress → Completed (or Declined).
5. **Admin Panel** (`/admin`) — providers table with Approve / Reject verification; all bookings table with status badges.

## UI/UX rules (must follow on every page)
- **Clean layout, generous whitespace** — max-width containers, 8px spacing scale, one main action per section.
- **High-contrast typography** — WCAG AA (4.5:1) minimum, clear size hierarchy (H1 > H2 > body > muted), no light-grey body text.
- **Mobile-first sticky booking CTA** — on phones, the "Book now" bar (price + button) is fixed at the bottom of provider/booking pages.
- **Skeleton loaders** — provider list, provider detail and dashboard tables show skeletons while (fake) data loads, never a blank screen.
- **Clear verification badges** — "Verified" badge with shield icon + tooltip ("ID & licence checked"); pending/rejected shown differently in admin.
- Light + dark mode both checked.

## 3. Data model (mock, `lib/data.ts`)
- **Service**: id, name, icon
- **Provider**: id, name, serviceId, hourlyRate, rating, reviewCount, verified (`pending|approved|rejected`), city, distanceKm, bio, workingHours `{mon: [9,17], ...}`
- **Booking**: id, providerId, customerName, date, time, urgent, status, total
- Relations: Provider → one Service; Booking → one Provider.
- New bookings + status changes are saved in a React context + `localStorage`.

## 4. Tech stack + commands
Next.js (App Router, TypeScript) · Tailwind CSS · shadcn/ui (button, card, badge, table, input, select, switch, dialog) · light + dark mode.
- Install: `npm install`
- Dev: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`

## 5. Out of scope (v1)
Real backend/database, login/auth, payments, maps, French, emails/SMS, reviews writing, document upload.

## 6. Done checklist
- [ ] `npm run build` and `npm run lint` pass
- [ ] Bad postal code (e.g. `12345`) shows an error; `M5V 2T6` works
- [ ] Search → provider → pick slot → urgent toggle changes price → booking confirmed
- [ ] New booking appears in Provider Dashboard and Admin bookings
- [ ] Provider can accept / move job status; admin can approve/reject a provider
- [ ] Works on phone width, light + dark mode
- [ ] Sticky "Book now" bar visible on phone width on provider page
- [ ] Skeletons show before provider list / tables appear
- [ ] Verified badge visible on every verified provider card and detail page
