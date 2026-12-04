import { MailIcon, PhoneIcon } from "lucide-react"
import type { Metadata } from "next"

import { FaqList } from "@/components/site/faq-list"
import { PageHero } from "@/components/site/page-hero"
import { Reveal } from "@/components/site/reveal"
import { Container } from "@/components/site/section-heading"
import { FAQS, type Faq } from "@/lib/faqs"

export const metadata: Metadata = { title: "FAQ" }

const GROUPS: Faq["group"][] = ["Booking & payment", "Pros & safety", "Accounts", "For pros"]

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Questions? We've got answers." text="Everything about booking, deposits, payments and safety. Can't find it? Talk to us." />
      <Container className="grid gap-16 py-24 sm:py-32 lg:grid-cols-[240px_1fr]">
        <nav aria-label="FAQ topics" className="hidden lg:block">
          <ul className="sticky top-24 flex flex-col gap-1 text-sm">
            {GROUPS.map((g) => (
              <li key={g}><a href={`#${g.replace(/\W+/g, "-").toLowerCase()}`} className="block rounded-full px-4 py-2 text-muted-foreground hover:bg-muted hover:text-foreground">{g}</a></li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-16">
          {GROUPS.map((g) => (
            <Reveal key={g}>
              <section id={g.replace(/\W+/g, "-").toLowerCase()} className="scroll-mt-24" aria-labelledby={`h-${g}`}>
                <h2 id={`h-${g}`} className="text-2xl font-light tracking-tight sm:text-3xl">{g}</h2>
                <div className="mt-4"><FaqList items={FAQS.filter((f) => f.group === g)} /></div>
              </section>
            </Reveal>
          ))}
          <div id="contact" className="rounded-3xl bg-sky/70 p-8">
            <h2 className="text-2xl font-light tracking-tight">Still need help?</h2>
            <p className="mt-2 text-muted-foreground">We reply within one business hour, 8am–8pm ET, seven days a week.</p>
            <div className="mt-5 flex flex-wrap gap-6 text-[0.95rem]">
              <a href="tel:+18005550199" className="flex items-center gap-2 font-medium text-primary"><PhoneIcon className="size-4" aria-hidden /> 1-800-555-0199</a>
              <a href="mailto:help@homehelp.example" className="flex items-center gap-2 font-medium text-primary"><MailIcon className="size-4" aria-hidden /> help@homehelp.example</a>
            </div>
          </div>
        </div>
      </Container>
    </>
  )
}
