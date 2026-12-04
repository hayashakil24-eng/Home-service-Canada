import { BadgeCheckIcon, CreditCardIcon, FileCheck2Icon, LifeBuoyIcon, LockIcon, StarIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { CtaBand, PageHero } from "@/components/site/page-hero"
import { Reveal } from "@/components/site/reveal"
import { Container, SectionHeading } from "@/components/site/section-heading"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = { title: "Safety & verification" }

const STANDARDS = [
  { icon: BadgeCheckIcon, title: "Government ID", text: "Every pro uploads a valid government photo ID. Our team matches it to their profile before they can take a job." },
  { icon: FileCheck2Icon, title: "Trade licences", text: "Where a province requires a licence (electricians, plumbers, gas fitters), we check the licence number and expiry date." },
  { icon: LockIcon, title: "Private until you book", text: "Pros' contact details stay hidden until a deposit is paid, and your address is only shared after a pro accepts." },
  { icon: CreditCardIcon, title: "Secure card payments", text: "Payments go through a PCI-DSS certified processor. HomeHelp never stores your full card number." },
  { icon: StarIcon, title: "Honest reviews", text: "Only customers who paid for a completed job can review it. We never remove a review for being negative." },
  { icon: LifeBuoyIcon, title: "Help if things go wrong", text: "Report an issue from any job. We can hold the payment while our support team sorts it out." },
]

const CHECKS = [
  ["Electrical", "Government ID · Provincial electrical licence (e.g. ESA/ECRA in Ontario, Master Electrician in BC)"],
  ["Plumbing", "Government ID · Provincial plumbing licence or Red Seal certificate"],
  ["Cleaning", "Government ID"],
  ["Handyman", "Government ID · Licence for any regulated work (we don't list regulated electrical or gas work under Handyman)"],
  ["Snow Removal", "Government ID"],
]

export default function SafetyPage() {
  return (
    <>
      <PageHero eyebrow="Safety & verification" title="Trust isn't a feature. It's the whole point." text="Here is exactly what we check, what we protect, and what happens if something goes wrong." />

      <Container className="py-24 sm:py-32">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {STANDARDS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={(i % 3) * 0.06} className="h-full">
              <div className="h-full rounded-3xl border bg-card p-7">
                <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden /></span>
                <h2 className="mt-6 text-xl font-semibold tracking-tight">{title}</h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>

      <section className="bg-sky/70 py-24 sm:py-32">
        <Container>
          <Reveal><SectionHeading eyebrow="What we check" title="Checks for each service." /></Reveal>
          <Reveal delay={0.1}>
            <div className="mt-12 overflow-hidden rounded-3xl border bg-card">
              <table className="w-full text-start text-[0.95rem]">
                <caption className="sr-only">Documents checked for each service</caption>
                <thead className="bg-muted/60 text-sm text-muted-foreground">
                  <tr><th scope="col" className="px-6 py-4 text-start font-medium">Service</th><th scope="col" className="px-6 py-4 text-start font-medium">What the pro must provide</th></tr>
                </thead>
                <tbody>
                  {CHECKS.map(([s, c]) => (
                    <tr key={s} className="border-t"><th scope="row" className="px-6 py-5 text-start font-semibold">{s}</th><td className="px-6 py-5 text-muted-foreground">{c}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </Container>
      </section>

      <div className="pt-24 sm:pt-32">
        <CtaBand title="Something not right with a job?" text="Open the job in My Jobs and tap Report an issue. We reply within one business day.">
          <Button variant="cta" size="xl" nativeButton={false} render={<Link href="/jobs" />}>Go to My Jobs</Button>
        </CtaBand>
      </div>
    </>
  )
}
