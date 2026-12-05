# Spec — HomeHelp Canada (frontend demo)

## 1. Goal

A clickable frontend demo of an on-demand home services marketplace for Canada. Customers find a local pro, pay a deposit to unlock the pro's contact and send a job offer, then follow the job until it is done. Pros manage their profile, availability, documents, jobs and earnings. Admins run the platform.
Everything is mock data in the browser (`localStorage`). Supabase + Stripe come later.

## 2. Pages

### Public site (`app/(site)`)

| Route                                               | What's on it                                                                                                                    |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                 | Scroll-scrubbed video hero, postal code + service search, how it works, trust points                                            |
| `/services`                                         | All service categories                                                                                                          |
| `/search?postal=&service=`                          | Provider cards (photo, rate CAD, rating, Verified badge, distance), sort by price / rating, skeleton + empty state              |
| `/providers/[id]`                                   | Profile, reviews, availability. Contact is **locked** until the customer pays the deposit. Sticky "Unlock & Book" bar on phones |
| `/how-it-works`, `/become-a-pro`, `/safety`, `/faq` | Info pages                                                                                                                      |
| `/terms`, `/privacy`, `/refund-policy`              | Legal pages                                                                                                                     |

### Accounts (`app/(auth)`, `app/(admin-auth)`)

`/login`, `/register` (customer or pro), `/forgot-password`, `/admin/login`, `/logout`. Role guards on `/provider/*` and `/admin/*`.

### Customer area (needs login)

| Route            | What's on it                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `/jobs`          | My jobs: Active / Past tabs, empty state                                                                                            |
| `/jobs/[id]`     | Unlocked contact, status timeline (Offered → Accepted → On the way → In progress → Completed), report issue / dispute, leave review |
| `/billing`       | Transactions, invoice PDF download, saved cards                                                                                     |
| `/account`       | Profile, saved addresses (postal code checked), change password, notification preferences                                           |
| `/notifications` | All notifications (also a drawer from the bell icon)                                                                                |

### Provider dashboard (`/provider/*`)

Job offers (accept / decline, move status), Profile & rates, Availability (weekly grid), Documents (upload ID / licence, Pending / Verified / Rejected), Earnings (balance, payouts, payout method last 4 only).

### Admin dashboard (`/admin/*`)

Overview, Disputes, Bookings, Payments, Providers, Documents, Users (suspend), Reviews (hide), Settings (platform fee, urgent fee).

## 3. In scope (all mock)

- **Auth:** register / login / logout per role, saved in `localStorage`. Demo logins (password `Demo1234!`): emma@homehelp.demo (customer), liam@homehelp.demo (pro), admin@homehelp.demo.
- **Payments:** add card (Luhn check, brand detection, expiry, CVC). Only brand + last 4 are stored. Deposit = 1 hour of the pro's rate. Test card `4000 0000 0000 0002` is declined.
- **Reviews:** customer leaves stars + text after a completed job; shown on the provider page; admin can hide.
- **Uploads:** pro documents store the file name only; admin approves or rejects.
- **Notifications:** per user, saved in `localStorage`.

## 4. UI/UX rules (every page)

- Clean layout, generous whitespace, 8px spacing scale, one main action per section.
- WCAG AA contrast, clear type hierarchy (Bricolage Grotesque headings).
- Every page has: loading skeleton, empty state, error state, phone / tablet / desktop layouts, light + dark mode.
- Verified badge with shield icon on every verified pro.

## 5. Tech stack + commands

Next.js (App Router, TypeScript) · Tailwind CSS · shadcn/ui · Zustand stores in `lib/*-store.ts` · jspdf for invoices · Vitest.

- Dev: `pnpm dev` · Build: `pnpm build` · Lint: `pnpm lint` · Tests: `npx vitest run`

## 6. Out of scope (for now)

Real backend / database, real payments (Stripe), real file storage, maps, French, emails / SMS.

## 7. Done checklist

- [ ] `build`, `lint` and `vitest` pass
- [ ] Bad postal code (`12345`) shows an error; `M5V 2T6` works
- [ ] Customer: register → search → locked provider → add card → pay deposit → contact unlocked → `/jobs/[id]`
- [ ] Pro: see offer → accept → On the way → Completed; customer timeline + notification update
- [ ] Customer leaves a review → it shows on the provider page; invoice PDF downloads from `/billing`
- [ ] Admin approves a document
- [ ] Every page works at phone width and in light + dark mode
