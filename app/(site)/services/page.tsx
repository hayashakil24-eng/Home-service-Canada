import { ArrowRightIcon, CheckIcon } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { Reveal } from "@/components/site/reveal"
import { SearchBar } from "@/components/site/search-bar"
import { Container, SectionHeading } from "@/components/site/section-heading"
import { SERVICE_ICONS } from "@/components/site/service-icons"
import { SitePhoto } from "@/components/site/site-photo"
import { Button } from "@/components/ui/button"
import { cad, SEED_PROVIDERS, SERVICES } from "@/lib/hs-data"
import { sitePhoto } from "@/lib/site-images"

export const metadata: Metadata = { title: "All services", description: "Electrical, plumbing, cleaning, handyman and snow removal pros across Canada." }

export default function ServicesPage() {
  return (
    <>
      <section className="bg-sky/70 py-20 sm:py-28">
        <Container>
          <Reveal>
            <SectionHeading as="h1" eyebrow="Services" title="Every kind of help your home needs." text="Pick a service to see verified pros near you, their prices and when they're free." />
            <SearchBar className="mt-10 max-w-3xl" />
          </Reveal>
        </Container>
      </section>

      <Container className="flex flex-col gap-6 py-20 sm:py-28">
        {SERVICES.map((s, i) => {
          const Icon = SERVICE_ICONS[s.id]
          const pros = SEED_PROVIDERS.filter((p) => p.serviceId === s.id && p.verification === "approved").length
          return (
            <Reveal key={s.id}>
              <article className="grid items-center gap-8 rounded-[2rem] border bg-card p-4 sm:p-6 md:grid-cols-[minmax(0,0.9fr)_1.1fr] md:gap-12">
                <SitePhoto src={sitePhoto(`service-${s.id}`)} alt={`${s.name} pro at work`} icon={Icon} className={i % 2 ? "aspect-[4/3] md:order-2" : "aspect-[4/3]"} />
                <div className="px-2 pb-4 md:px-0 md:pb-0">
                  <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden /></span>
                  <h2 className="mt-6 text-3xl font-light tracking-tight sm:text-4xl">{s.name}</h2>
                  <p className="mt-3 max-w-lg text-lg leading-relaxed text-muted-foreground">{s.details}</p>
                  <ul className="mt-6 grid max-w-lg gap-2 sm:grid-cols-2">
                    {s.jobs.map((j) => (
                      <li key={j} className="flex items-center gap-2 text-sm"><CheckIcon className="size-4 text-success" aria-hidden />{j}</li>
                    ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <Button variant="cta" size="xl" nativeButton={false} render={<Link href={`/search?service=${s.id}`} />}>
                      Find {s.name.toLowerCase()} pros <ArrowRightIcon aria-hidden />
                    </Button>
                    <p className="text-sm text-muted-foreground">From <b className="text-foreground">{cad(s.fromRate)}</b>/hr · {pros} verified {pros === 1 ? "pro" : "pros"}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          )
        })}
      </Container>
    </>
  )
}
