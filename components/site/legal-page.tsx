import { TriangleAlertIcon } from "lucide-react"

import { Container } from "./section-heading"

export type LegalSection = { title: string; body: string[] }

/** Reading layout for Terms / Privacy / Refund: contents list + numbered sections. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  const id = (t: string) => t.replace(/\W+/g, "-").toLowerCase()
  return (
    <Container className="py-16 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Legal</p>
        <h1 className="mt-4 text-4xl font-light tracking-tight sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated {updated}</p>
        <p role="note" className="mt-8 flex gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm text-warning-foreground dark:text-warning">
          <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
          Placeholder text for the demo. Have a Canadian lawyer review this page before launch.
        </p>
        <p className="mt-8 text-lg leading-relaxed text-muted-foreground">{intro}</p>
        <nav aria-label="On this page" className="mt-10 rounded-2xl bg-sky/70 p-6">
          <p className="text-sm font-semibold">On this page</p>
          <ol className="mt-3 grid list-decimal gap-1.5 ps-5 text-sm sm:grid-cols-2">
            {sections.map((s) => <li key={s.title}><a href={`#${id(s.title)}`} className="text-primary underline-offset-4 hover:underline">{s.title}</a></li>)}
          </ol>
        </nav>
        <div className="mt-12 flex flex-col gap-10">
          {sections.map((s, i) => (
            <section key={s.title} id={id(s.title)} className="scroll-mt-24">
              <h2 className="text-xl font-semibold tracking-tight">{i + 1}. {s.title}</h2>
              {s.body.map((p) => <p key={p} className="mt-3 leading-relaxed text-muted-foreground">{p}</p>)}
            </section>
          ))}
        </div>
      </div>
    </Container>
  )
}
