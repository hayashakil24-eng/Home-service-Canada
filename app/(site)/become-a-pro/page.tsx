import { BadgeCheckIcon, CalendarCheckIcon, CheckIcon, HandCoinsIcon, ShieldCheckIcon, UserPlusIcon, WalletIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { CtaBand } from "@/components/site/page-hero"
import { Reveal } from "@/components/site/reveal"
import { Container, SectionHeading } from "@/components/site/section-heading"
import { SitePhoto } from "@/components/site/site-photo"
import { Steps } from "@/components/site/steps"
import { Button } from "@/components/ui/button"
import { sitePhoto } from "@/lib/site-images"

export const metadata: Metadata = { title: "Become a Pro", description: "Get paid job offers from homeowners near you. Free to join." }

const PERKS = [
  { icon: HandCoinsIcon, title: "Every offer is paid", text: "Customers pay a deposit before they see your number. No tire-kickers, no lead fees." },
  { icon: CalendarCheckIcon, title: "Your hours, your rate", text: "Set your own hourly rate and working hours. Turn on Same-Day Urgent for 25% more." },
  { icon: WalletIcon, title: "Weekly payouts", text: "Earnings go to your bank account or debit card every Monday." },
  { icon: BadgeCheckIcon, title: "A badge that means something", text: "Verified pros get the badge customers look for, and show up first in search." },
]

export default function BecomeAProPage() {
  return (
    <>
      <section className="px-3 pt-3 sm:px-5">
        <div className="grid items-center gap-10 overflow-hidden rounded-[2rem] bg-sky p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
          <Reveal>
            <SectionHeading as="h1" eyebrow="Become a Pro" title="More good jobs. Less chasing." text="Join HomeHelp free and get paid job offers from homeowners near you, with the deposit already in." />
            <div className="mt-10 flex flex-wrap gap-3">
              <Button variant="cta" size="xl" nativeButton={false} render={<Link href="/register?role=provider" />}><UserPlusIcon aria-hidden /> Join as a pro</Button>
              <Button variant="outline" size="xl" className="rounded-full" nativeButton={false} render={<Link href="/login?next=%2Fprovider" />}>Pro log in</Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">Free to join · Small service fee only on completed jobs</p>
          </Reveal>
          <Reveal delay={0.1}>
            <SitePhoto src={sitePhoto("become-a-pro")} alt="A smiling tradesperson with their tools" icon={ShieldCheckIcon} className="aspect-[4/3]" priority />
          </Reveal>
        </div>
      </section>

      <Container className="py-24 sm:py-32">
        <Reveal><SectionHeading eyebrow="Why pros join" title="Built for people who do real work." /></Reveal>
        <dl className="mt-12 grid gap-4 md:grid-cols-2">
          {PERKS.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={(i % 2) * 0.06} className="h-full">
              <div className="flex h-full gap-5 rounded-3xl border bg-card p-7">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden /></span>
                <div><dt className="text-lg font-semibold">{title}</dt><dd className="mt-1.5 leading-relaxed text-muted-foreground">{text}</dd></div>
              </div>
            </Reveal>
          ))}
        </dl>
      </Container>

      <section className="bg-sky/70 py-24 sm:py-32">
        <Container>
          <Reveal><SectionHeading eyebrow="Getting started" title="Up and running in a day." /></Reveal>
          <div className="mt-12">
            <Steps items={[
              { icon: UserPlusIcon, title: "Sign up", text: "Create your account and add your service, rate and city. It takes about two minutes." },
              { icon: ShieldCheckIcon, title: "Get verified", text: "Upload your ID and trade licence. Our team reviews them, usually within one business day." },
              { icon: HandCoinsIcon, title: "Start earning", text: "Paid job offers arrive in your dashboard. Accept the ones you want." },
            ]} />
          </div>
        </Container>
      </section>

      <Container className="py-24 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal><SectionHeading eyebrow="Requirements" title="What you'll need." /></Reveal>
          <Reveal delay={0.1}>
            <ul className="flex flex-col divide-y rounded-3xl border bg-card">
              {["18 or older and legally able to work in Canada", "A valid government photo ID", "A provincial trade licence for regulated work (electrical, plumbing, gas)", "A phone that can receive job alerts", "A Canadian bank account or debit card for payouts"].map((t) => (
                <li key={t} className="flex items-center gap-3 px-6 py-4"><CheckIcon className="size-4 shrink-0 text-success" aria-hidden />{t}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </Container>

      <CtaBand title="Your next customer is already looking." text="Join free today. You only pay a small fee when you complete a job.">
        <Button variant="cta" size="xl" nativeButton={false} render={<Link href="/register?role=provider" />}>Join as a pro</Button>
      </CtaBand>
    </>
  )
}
