import type { Metadata } from "next"

import { LegalPage } from "@/components/site/legal-page"

export const metadata: Metadata = { title: "Refund Policy" }

export default function RefundPolicyPage() {
  return (
    <LegalPage
      title="Refund Policy"
      updated="December 4, 2026"
      intro="Fair to homeowners, fair to pros. Here's when you get your money back."
      sections={[
        { title: "Pro declines or doesn't reply", body: ["If the pro declines your job offer or doesn't respond within 24 hours, your deposit is refunded in full, automatically."] },
        { title: "You cancel early", body: ["Cancel more than 24 hours before the start time and your deposit is refunded in full."] },
        { title: "You cancel late", body: ["Cancel less than 24 hours before the start time and the pro keeps the deposit to cover their reserved time. Same-Day Urgent bookings can be cancelled free within 10 minutes of booking."] },
        { title: "Pro doesn't show up", body: ["Report it from the job page. Once confirmed, you get a full refund plus a $20 credit toward your next booking."] },
        { title: "Problems with the work", body: ["Report an issue within 7 days of completion. We'll hold the payment, talk to both sides, and may refund part or all of the job."] },
        { title: "How refunds are paid", body: ["Refunds go back to the original card within 5–10 business days, depending on your bank."] },
      ]}
    />
  )
}
