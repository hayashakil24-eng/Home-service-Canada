import type { Metadata } from "next"

import { LegalPage } from "@/components/site/legal-page"

export const metadata: Metadata = { title: "Privacy Policy" }

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 4, 2026"
      intro="We collect only what we need to connect you with a pro and process payments, and we handle it in line with Canada's Personal Information Protection and Electronic Documents Act (PIPEDA) and applicable provincial laws, including Quebec's Law 25."
      sections={[
        { title: "What we collect", body: ["Account details (name, email, phone, postal code), job details you enter, payment confirmations from our processor, and for pros, identity and licence documents.", "We do not receive or store your full card number."] },
        { title: "How we use it", body: ["To show you pros near you, unlock contact details after a deposit, send job offers and updates, process payments, verify pros and prevent fraud."] },
        { title: "Who we share it with", body: ["The pro you book sees your name, job details and area; your street address is shared after they accept. Our payment processor and hosting providers process data on our behalf under contract. We never sell personal information."] },
        { title: "Where it's stored", body: ["Data may be stored on servers outside your province or outside Canada, protected by contract to a comparable standard."] },
        { title: "How long we keep it", body: ["Account data is kept while your account is open and for up to 7 years after for tax and legal records. Pro documents are deleted 90 days after a pro closes their account."] },
        { title: "Your rights", body: ["You can access, correct or delete your personal information, and withdraw consent for marketing, from your account settings or by contacting us."] },
        { title: "Contact our Privacy Officer", body: ["privacy@homehelp.example"] },
      ]}
    />
  )
}
