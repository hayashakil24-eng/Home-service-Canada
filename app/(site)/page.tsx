import { ArrowRightIcon, BadgeCheckIcon, CheckIcon, CreditCardIcon, LockIcon, ShieldCheckIcon, StarIcon } from "lucide-react"
import Link from "next/link"

import { FaqList } from "@/components/site/faq-list"
import { QuoteForm } from "@/components/site/quote-form"
import { Reveal } from "@/components/site/reveal"
import { ReviewCard } from "@/components/site/review-card"
import { ScrollHero } from "@/components/site/scroll-hero"
import { SearchBar } from "@/components/site/search-bar"
import { Container, SectionHeading } from "@/components/site/section-heading"
import { SERVICE_ICONS } from "@/components/site/service-icons"
import { SitePhoto } from "@/components/site/site-photo"
import { Steps } from "@/components/site/steps"
import { Button } from "@/components/ui/button"
import { FAQS } from "@/lib/faqs"
import { cad, SEED_PROVIDERS, SERVICES } from "@/lib/hs-data"
import { SEED_REVIEWS } from "@/lib/hs-reviews"
import { heroVideo, sitePhoto } from "@/lib/site-images"

const WHY = [
  { icon: BadgeCheckIcon, title: "Verified, every one", text: "ID and trade licences reviewed by our team before a pro takes a single job." },
  { icon: LockIcon, title: "Contact on your terms", text: "Details unlock with a small deposit, so every booking is serious on both sides." },
  { icon: CreditCardIcon, title: "Link your card once", text: "International cards welcome. After the first time, booking is one tap." },
  { icon: StarIcon, title: "Reviews you can trust", text: "Only customers who paid for a finished job can leave a review." },
]

export default function HomePage() {
  const reviews = [SEED_REVIEWS.find((r) => r.providerId === "p4")!, SEED_REVIEWS.find((r) => r.providerId === "p1")!, SEED_REVIEWS.find((r) => r.providerId === "p6")!]

  return (
    <>
      {/* HERO: scroll-driven video (spray → foam → wipe → smile), like the reference video */}
      <ScrollHero
        video={heroVideo()}
        poster={sitePhoto("hero")}
        statement={<>Professional care.<br />Visible results.</>}
        intro={
          <Container className="py-8 sm:py-20">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              <ShieldCheckIcon className="size-4" aria-hidden /> Verified pros across Canada
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl leading-[1.04] font-light tracking-tight text-balance sm:mt-6 sm:text-7xl">
              Home help you can <span className="font-normal">actually trust.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg">
              Electricians, plumbers, cleaners and more, checked by us and booked in minutes. Pay a small deposit, unlock the pro, get it done.
            </p>
            <SearchBar className="mt-6 max-w-2xl sm:mt-10" />
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["ID & licence checked", "Deposit counts toward your bill", "Same-day available"].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><CheckIcon className="size-4 text-success" aria-hidden />{t}</li>
              ))}
            </ul>
          </Container>
        }
      />

      {/* INTRO statement */}
      <Container className="py-24 sm:py-32">
        <Reveal className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow="What we do" title={<>Small jobs. Big jobs.<br />One trusted place.</>} text="From a flickering light to a full winter of snow clearing, HomeHelp connects you with local pros who show up and do it right." />
          <Link href="/services" className="flex shrink-0 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline">
            Explore all services <ArrowRightIcon className="size-4" aria-hidden />
          </Link>
        </Reveal>

        {/* SERVICES: photo cards */}
        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {SERVICES.map((s, i) => {
            const Icon = SERVICE_ICONS[s.id]
            return (
              <Reveal key={s.id} delay={i * 0.06}>
                <Link href={`/search?service=${s.id}`} className="group block rounded-3xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                  <SitePhoto src={sitePhoto(`service-${s.id}`)} alt={`${s.name} pro at work`} icon={Icon} className="aspect-[4/5] transition-transform duration-500 group-hover:scale-[1.015]" />
                  <div className="mt-4 flex items-start justify-between gap-2 px-1">
                    <div>
                      <h3 className="font-semibold">{s.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{s.blurb}</p>
                    </div>
                    <ArrowRightIcon className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
                  </div>
                  <p className="mt-2 px-1 text-sm">From <b>{cad(s.fromRate)}</b>/hr</p>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </Container>

      {/* WHY: photo + 4 points */}
      <section className="bg-sky/70 py-24 sm:py-32">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <SitePhoto src={sitePhoto("why")} alt="A pro doing careful, detailed work" icon={BadgeCheckIcon} className="aspect-[4/5] max-h-[640px]" />
          </Reveal>
          <div>
            <Reveal>
              <SectionHeading eyebrow="Why HomeHelp" title="Good work is in the details." text="We built HomeHelp around the things that make hiring someone for your home feel safe." />
            </Reveal>
            <dl className="mt-12 grid gap-8 sm:grid-cols-2">
              {WHY.map(({ icon: Icon, title, text }, i) => (
                <Reveal key={title} delay={i * 0.06}>
                  <dt className="flex items-center gap-3 font-semibold">
                    <span className="grid size-10 place-items-center rounded-xl bg-background text-primary ring-1 ring-border"><Icon className="size-4.5" aria-hidden /></span>
                    {title}
                  </dt>
                  <dd className="mt-3 leading-relaxed text-muted-foreground">{text}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* RESULTS: big photo */}
      <Container className="py-24 sm:py-32">
        <Reveal>
          <SectionHeading align="center" eyebrow="The result" title={<>Results you can see.<br />Peace of mind you can feel.</>} />
        </Reveal>
        <Reveal delay={0.1}>
          <SitePhoto src={sitePhoto("results")} alt="A bright, freshly finished kitchen" className="mt-14 aspect-[16/9] w-full sm:aspect-[21/9]" />
        </Reveal>
      </Container>

      {/* STEPS */}
      <section className="pb-24 sm:pb-32">
        <Container>
          <Reveal className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading eyebrow="How it works" title="Get help in three easy steps." />
            <Link href="/how-it-works" className="flex shrink-0 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline">
              More about how it works <ArrowRightIcon className="size-4" aria-hidden />
            </Link>
          </Reveal>
          <Steps />
        </Container>
      </section>

      {/* REVIEWS */}
      <section className="bg-sky/70 py-24 sm:py-32">
        <Container>
          <Reveal>
            <SectionHeading eyebrow="Reviews" title="Loved by homeowners across Canada." />
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {reviews.map((r, i) => (
              <Reveal key={r.id} delay={i * 0.06} className="h-full">
                <ReviewCard review={r} about={SEED_PROVIDERS.find((p) => p.id === r.providerId)!.name.split(" ")[0]} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <Container className="grid gap-12 py-24 sm:py-32 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <SectionHeading eyebrow="FAQ" title="Your questions, answered." />
          <Button variant="outline" className="mt-8 h-11 rounded-full px-5" nativeButton={false} render={<Link href="/faq" />}>
            See all questions
          </Button>
        </Reveal>
        <Reveal delay={0.1}>
          <FaqList items={FAQS.filter((f) => f.home)} />
        </Reveal>
      </Container>

      {/* QUOTE */}
      <section id="quote" className="scroll-mt-20 bg-sky/70 py-24 sm:py-32">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <Reveal>
            <SectionHeading eyebrow="Request a quote" title="Not sure who to pick? Start here." text="Tell us what you need. We'll match you with up to three verified pros nearby." />
            <ul className="mt-8 flex flex-col gap-3">
              {["Free and no obligation", "Reply within one business hour", "Only verified, insured pros"].map((t) => (
                <li key={t} className="flex items-center gap-3"><span className="grid size-6 place-items-center rounded-full bg-success/12 text-success"><CheckIcon className="size-3.5" aria-hidden /></span>{t}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <QuoteForm />
          </Reveal>
        </Container>
      </section>
    </>
  )
}
