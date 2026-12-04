"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { Faq } from "@/lib/faqs"

/** FAQ accordion: one open at a time, keyboard friendly. */
export function FaqList({ items }: { items: Faq[] }) {
  return (
    <Accordion className="w-full">
      {items.map((f) => (
        <AccordionItem key={f.q} value={f.q} className="border-b py-1">
          <AccordionTrigger className="py-5 text-start text-base font-medium hover:no-underline">{f.q}</AccordionTrigger>
          <AccordionContent className="pb-5 text-[0.95rem] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
