"use client"

import { MailIcon, MessageCircleIcon, PhoneIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"

/** The floating yellow "Talk with us" pill from the video (bottom-right). Opens quick contact options. */
export function TalkButton() {
  // Provider pages have a sticky booking bar at the bottom on phones/tablets; keep the corner free there.
  const onProfile = usePathname().startsWith("/providers/")
  return (
    <div className={cn("fixed right-5 bottom-5 z-40 sm:right-8 sm:bottom-8", onProfile && "max-lg:hidden")}>
      <Popover>
        <PopoverTrigger render={<Button variant="cta" className="h-12 px-5 shadow-lg" />}>
          <MessageCircleIcon className="size-4.5" aria-hidden />
          Talk with us
        </PopoverTrigger>
        <PopoverContent side="top" align="end" className="w-72">
          <PopoverHeader>
            <PopoverTitle>Need a hand?</PopoverTitle>
            <PopoverDescription>We reply within one business hour, 8am–8pm ET.</PopoverDescription>
          </PopoverHeader>
          <div className="mt-3 flex flex-col gap-1 text-sm">
            <a href="tel:+18005550199" className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted">
              <PhoneIcon className="size-4 text-primary" aria-hidden /> 1-800-555-0199
            </a>
            <a href="mailto:help@homehelp.example" className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted">
              <MailIcon className="size-4 text-primary" aria-hidden /> help@homehelp.example
            </a>
            <Link href="/faq" className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted">
              <MessageCircleIcon className="size-4 text-primary" aria-hidden /> Read the FAQ
            </Link>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
