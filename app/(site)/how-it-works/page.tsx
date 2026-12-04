import { BriefcaseIcon, CheckCircle2Icon, InboxIcon, WalletIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { CtaBand, PageHero } from "@/components/site/page-hero"
import { Reveal } from "@/components/site/reveal"
import { Container, SectionHeading } from "@/components/site/section-heading"
import { Steps } from "@/components/site/steps"
import { Button } from "@/components/ui/button"
import { cad } from "@/lib/hs-data"

export const metadata: Metadata = { title: "How it works" }

const PRO_STEPS = [
  { icon: BriefcaseIcon, title: "Create your profile", text: "Add your services, hourly rate and working hours, then upload your ID and trade licence." },
  { icon: InboxIcon, title: "Receive paid job offers", text: "Every offer comes with a deposit already paid, so you only talk to serious customers." },
  { icon: WalletIcon, title: "Do great work, get paid", text: "Mark the job complete. Earnings land in your bank account every Monday." },
]

export default function HowItWorksPage() {
  const rate = 100, hours = 3
  return (
    <>
      <PageHero eyebrow="How it works" title="Simple for homeowners. Fair for pros." text="Contact details unlock with a small deposit. That one rule keeps spam out and makes every booking count." />

      <Container className="py-24 sm:py-32">
        <Reveal><SectionHeading eyebrow="For homeowners" title="From search to sorted in three steps." /></Reveal>
        <div className="mt-12"><Steps /></div>
      </Container>

      <section className="bg-sky/70 py-24 sm:py-32">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <SectionHeading eyebrow="The deposit" title="Where does my deposit go?" text="It's one hour of the pro's rate, charged to your saved card when you book. It isn't an extra fee: it comes off your final bill." />
            <ul className="mt-8 flex flex-col gap-3">
              {["Unlocks the pro's phone and email instantly", "Sends your job offer to the pro", "Full refund if they decline or don't reply", "Free cancellation up to 24 hours before"].map((t) => (
                <li key={t} className="flex items-center gap-3"><CheckCircle2Icon className="size-5 text-success" aria-hidden />{t}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="rounded-3xl border bg-card p-8 shadow-[var(--surface-shadow-raised)]">
              <p className="text-sm font-semibold tracking-[0.14em] text-muted-foreground uppercase">Example</p>
              <p className="mt-2 text-lg">A {hours}-hour job with a {cad(rate)}/hr electrician</p>
              <dl className="mt-6 space-y-3 text-[0.95rem]">
                <div className="flex justify-between"><dt className="text-muted-foreground">Deposit when you book</dt><dd className="font-medium">{cad(rate)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Charged when the job is done</dt><dd className="font-medium">{cad(rate * (hours - 1))}</dd></div>
                <div className="flex justify-between border-t pt-3 text-lg"><dt>Total for the job</dt><dd className="font-semibold">{cad(rate * hours)}</dd></div>
              </dl>
              <p className="mt-4 text-xs text-muted-foreground">Plus applicable sales tax (GST/HST/PST) for your province.</p>
            </div>
          </Reveal>
        </Container>
      </section>

      <Container className="py-24 sm:py-32">
        <Reveal><SectionHeading eyebrow="For pros" title="Only serious customers. No lead fees." /></Reveal>
        <div className="mt-12"><Steps items={PRO_STEPS} /></div>
      </Container>

      <CtaBand title="Ready when you are." text="Browse verified pros near you, or join as a pro and start getting paid job offers.">
        <Button variant="cta" size="xl" nativeButton={false} render={<Link href="/search" />}>Find a pro</Button>
        <Button variant="outline" size="xl" className="rounded-full border-white/25 bg-transparent text-auth-panel-foreground hover:bg-white/10 hover:text-auth-panel-foreground" nativeButton={false} render={<Link href="/become-a-pro" />}>Become a Pro</Button>
      </CtaBand>
    </>
  )
}
