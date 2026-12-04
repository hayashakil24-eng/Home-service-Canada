import { Reveal } from "./reveal"
import { Container, SectionHeading } from "./section-heading"

/** The sky-blue title band at the top of inner pages. */
export function PageHero({ eyebrow, title, text, children }: { eyebrow: string; title: React.ReactNode; text?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="px-3 pt-3 sm:px-5">
      <div className="rounded-[2rem] bg-sky py-20 sm:py-28">
        <Container>
          <Reveal>
            <SectionHeading as="h1" eyebrow={eyebrow} title={title} text={text} />
            {children}
          </Reveal>
        </Container>
      </div>
    </section>
  )
}

/** Closing call-to-action band. */
export function CtaBand({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <Container className="pb-24 sm:pb-32">
      <Reveal>
        <div className="flex flex-col items-start justify-between gap-8 rounded-[2rem] bg-auth-panel p-10 text-auth-panel-foreground sm:p-14 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-light tracking-tight sm:text-4xl">{title}</h2>
            <p className="mt-3 max-w-xl opacity-80">{text}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">{children}</div>
        </div>
      </Reveal>
    </Container>
  )
}
