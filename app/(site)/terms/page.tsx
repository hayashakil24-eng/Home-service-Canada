import type { Metadata } from "next"

import { LegalPage } from "@/components/site/legal-page"

export const metadata: Metadata = { title: "Terms of Service" }

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="December 4, 2026"
      intro="These terms explain how HomeHelp Canada works for homeowners and for the independent pros who use it. By creating an account or booking a pro, you agree to them."
      sections={[
        { title: "What HomeHelp is", body: ["HomeHelp is a marketplace that connects homeowners with independent service professionals. Pros are not HomeHelp employees; they run their own businesses and are responsible for their work."] },
        { title: "Accounts", body: ["You must be 18 or older and give accurate information. Keep your password private; you're responsible for activity on your account."] },
        { title: "Booking deposit and contact unlock", body: ["A pro's contact details are shown after you pay a booking deposit equal to one hour of their rate. Paying the deposit also sends your job offer to the pro.", "The deposit is applied to your final bill. If the pro declines or doesn't respond within 24 hours, the deposit is refunded in full."] },
        { title: "Payments", body: ["You authorise HomeHelp to charge your saved card for deposits and for the remaining balance when a job is marked complete. Prices are in Canadian dollars and exclude applicable sales tax.", "Card details are handled by our PCI-DSS certified payment processor; HomeHelp does not store full card numbers."] },
        { title: "Cancellations", body: ["Cancellation rules are set out in our Refund Policy."] },
        { title: "Reviews", body: ["Only customers with a completed, paid job may leave a review. Reviews must be honest and must not include personal information, threats or hate speech."] },
        { title: "Pros' responsibilities", body: ["Pros must hold any licence their province requires for the work they accept, keep their documents current, and charge the rate shown on their profile."] },
        { title: "Limitation of liability", body: ["To the extent permitted by law, HomeHelp's liability for any claim is limited to the fees you paid HomeHelp for the job in question."] },
        { title: "Governing law", body: ["These terms are governed by the laws of the Province of Ontario and the federal laws of Canada that apply there."] },
        { title: "Contact", body: ["Questions about these terms: legal@homehelp.example."] },
      ]}
    />
  )
}
