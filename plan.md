# plan.md: HomeHelp Canada frontend rebuild

> Status (updated 2026-12-05). Work one milestone at a time, show screenshots, wait for Haya's "go".
> Branch: `main` (M0–M6 + photos committed; admin dashboard not committed yet).

| # | Milestone | Status |
|---|---|---|
| 0 | Clean up old site + unused template pages | ✅ Done |
| 1 | Design system (sky/navy/yellow tokens, Manrope, Reveal animation), header, footer, Talk-with-us button | ✅ Done |
| 2 | Mock accounts: /login, /register (customer/pro), /forgot-password, /admin/login, RoleGate on /provider + /admin | ✅ Done |
| 3 | Public pages: home, /services, /search, /providers/[id] (locked contact), info + legal pages | ✅ Done (photos still placeholders, see docs/image-credits.md) |
| 4 | Unlock & payment flow (add card dialog, deposit, contact unlock, job offer) | ✅ Done |
| 5 | Customer area: /jobs, /jobs/[id], /billing, /account, notifications | ✅ Done |
| 6 | Provider dashboard: 5 sections + admin document review | ✅ Done (waiting for Haya's review) |
| 6b | Admin dashboard: 9 sidebar pages (Overview, Disputes, Bookings, Payments, Providers, Documents, Users, Reviews, Settings) | ✅ Done (waiting for Haya's review) |
| 7 | Polish + update spec.md. Done: spec.md, loading/error per route group, public site sweep, document viewer, customer sweep, provider sweep (no fixes needed), admin sweep (swipe hint now shows on tablet too), auth store tests (`lib/auth-store.test.ts`; postal + login were already tested). Next: full journey screenshots | 🔄 In progress |

## Key decisions
- Payment = option A: booking deposit = 1 hour of pro's rate (`depositFor()` in lib/hs-data.ts). It unlocks contact + sends job offer.
- Everything is mock (localStorage). Supabase/Stripe later. Store only card brand + last4, never full number.
- Unlock flow: `components/site/unlock-dialog.tsx` (add card → confirm → pay). Card checks in `lib/card.ts` (tested). Saved cards + transactions in `lib/billing-store.ts`; notifications in `features/notifications/store.ts` (persisted, per user). Test card 4000 0000 0000 0002 = declined.
- Job status `pending` was renamed to `offered`. A paid booking has `customerId`, `deposit`, `paid: true`.
- Demo logins (password `Demo1234!`): emma@homehelp.demo (customer), liam@homehelp.demo (pro), admin@homehelp.demo (at /admin/login).
- Home hero = scroll-scrubbed video (`components/site/scroll-hero.tsx`, clip `public/images/hero-scroll.mp4`, poster `hero.jpg`). Re-encode new clips with `-g 1` (see docs/image-credits.md). Scrubs on every screen size; below 1024px the text gets a full soft shade and the video keeps her face in view. Reduce-motion gets a still hero.
- Milestone 5: customer pages share `components/account/account-shell.tsx` (login guard + tab links). Job status `on_the_way` added; change a status with `changeJobStatus()` in `lib/job-actions.ts` (also notifies the customer). Disputes live on the booking (`booking.dispute`). Addresses + notification prefs live on the `User` (`lib/auth.ts`). Invoice PDF: `lib/invoice.ts` (jspdf, loaded on click). The template demo clock is off (`DEMO_NOW = null` in lib/clock.ts) so "time ago" uses real dates.
- Milestone 6: pro pages live in `components/provider/*`, guarded once in `app/(shell)/provider/layout.tsx` (`ProviderGate`, `useMe()`). Sidebar is per role (`navFor()` in config/nav.ts). Provider now has `services[]`, `photoName`, `documents[]`, `payoutMethod` (last 4 only), `payouts[]`. Availability grid saves `slots` per day (`openHours()` in lib/hs-data.ts). Earnings = completed jobs minus 10% `PLATFORM_FEE` (`earningsSummary()`). Admin "Documents" tab: `components/admin/doc-review.tsx`. Demo store is version 4 (old saved demo data resets once).
- Gotcha: `AlertDialogAction` does not close the dialog by itself; control `open` when the action keeps the dialog mounted.
- Documents: uploads now save a small `previewUrl` (image shrunk to 1200px JPEG, PDF only if ≤1 MB; `makeDocPreview()` in lib/doc-file.ts). Admin + pro open it in `components/hs/doc-viewer.tsx` (Approve/Reject inside). Seed docs have no file → "Sample document" card. Real version: private Supabase Storage bucket + signed URLs, admin only.
- Demo data for the client demo: Emma (demo customer) has 6 jobs in every status (b0809 cancelled+refunded, b0903 completed+reviewed, b0905 completed waiting for a review, b1001 offered, b1006 accepted, b1007 on the way), 2 saved cards, 7 payments, 5 notifications, 2 addresses (`lib/demo-customer.ts` + `SEED_BOOKINGS`). Liam's Insurance slot is empty on purpose (shows the upload card). Store versions: demo v7, auth v2, billing v1, notifications v1 (old browser data resets once).
- Not built yet (ideas): an "Add card" button on /billing (cards are added while booking for now).
- Photos: drop files in public/images/ (names in docs/image-credits.md); Unsplash script download was blocked, Haya adds them by hand.

## Milestone 4: Unlock and payment flow (main points)
1. On the provider page, the customer clicks **Unlock & Book**.
   - Not logged in → `/login?next=...`.
   - No card → **Add card dialog**: number (Luhn check, brand detection), expiry, CVC, country, and a "Save card for future payments" checkbox.
   - Card saved → a confirm sheet: "Pay $X deposit with Visa •••• 4242".
2. Paying creates a booking in `lib/hs-store.ts` with `{paid: true, deposit, status: "offered"}`. It also adds a transaction to `lib/billing-store.ts` and a notification. Then it goes to `/jobs/[id]`.
3. The contact is now visible on the job page and on the provider page for this customer.

## Milestone 5: Customer account area (needs login)
| Route | What's on it |
|---|---|
| `/jobs` | My jobs list: Active / Past tabs, empty state |
| `/jobs/[id]` | Unlocked contact (call/email buttons), **status timeline** Offered → Accepted → On the way → In progress → Completed, **Report issue / Dispute** dialog, **Leave review** (stars + text) once completed |
| `/billing` | Transactions table (unlock deposits, job payments, auto-charges) + **Download invoice PDF** (built in the browser with `jspdf`) + saved card management |
| `/account` | Profile (name, phone), saved Canadian addresses (postal code checked), change password, notification preferences |
| Notifications | Slide-over drawer from the bell icon (reusing `features/notifications/store.ts`) plus a `/notifications` page: offer accepted, pro on the way, job completed, payment charged |

## Milestone 6: Provider dashboard (5 sections, in `app/(shell)/provider/*`)
Rebuild the current single page `provider-dashboard.tsx` into 5 pages, with the sidebar from `features/shell` and `config/nav.ts`:
1. **Profile & Rates:** bio, service categories (multi-select), hourly rate, photo.
2. **Availability:** weekly grid; switch days on and off, pick time slots by clicking.
3. **Documents:** drag-and-drop upload card (ID, trade licence) that shows a preview and stores the file name only, with Pending / Verified / Rejected badges.
4. **Job Offers:** a list of incoming offers (unlocked job details). Accept or Decline, then update the status: On the way → In progress → Completed. The customer's timeline and notifications update too.
5. **Earnings:** balance cards, a payout history table, and payout settings (bank or card, last 4 digits only).

Admin (`/admin`): keep the current panel. Add a document review tab where the admin approves or rejects provider documents, and the route guard.

## Milestone 7: Polish and spec
- Update `spec.md` with every new page; mock payments, reviews, auth and uploads move into scope.
- Every page needs: loading skeleton, empty state, error state, phone/tablet/desktop layouts, light + dark mode.

## Verification
- `npm run build`, `npm run lint` and `npx vitest run` pass. Add small tests for the Luhn/card brand check, postal code check, and auth store login/register.
- Run the app and take screenshots of the full journey:
  1. Register as a customer → search → provider page (locked) → add card → pay deposit → contact unlocked → `/jobs/[id]`.
  2. Log in as the provider → see the offer → accept → On the way → Completed.
  3. Back as the customer → timeline updated, notification shown → leave a review → review appears on the provider page → invoice PDF downloads from `/billing`.
  4. Admin login → approve a document.
  5. Check light/dark mode and phone width for each page.
- Show Haya the screenshots after each milestone before starting the next one.

## Admin dashboard (6b) notes
- Pages: `app/(shell)/admin/*`, components in `components/admin/*`, guarded by `AdminGate` in the admin layout. Sidebar = `ADMIN_NAV` (config/nav.ts) with count badges for disputes / pending pros / pending documents.
- Actions that notify people live in `lib/admin-actions.ts` (resolve dispute, cancel booking, suspend). Refunds also add a "refund" line to the customer's billing.
- Settings (platform fee, urgent fee) are in the store (`settings`) and used by the profile deposit, pro earnings and admin numbers. `PLATFORM_FEE`/`URGENT_FEE` are only defaults now.
- Suspended user: login refused (message only after the right password); a suspended pro is hidden from search and their profile.
- Hidden reviews are left out of the public profile.
- Store versions: `homehelp-demo` v6 (resets demo data), `homehelp-auth` v1 (keeps saved users, adds sample accounts).
- Payments page is built from bookings + payouts (mock). Real version: Stripe Connect.
- Needs Haya's review: suspend, refunds and payments (accounts + money).
