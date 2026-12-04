"use client"

import { BellIcon } from "lucide-react"
import { lazy, Suspense, useState } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useMyNotifications } from "@/features/notifications/use-my-notifications"
import { homeFor, type User } from "@/lib/auth"

const Body = lazy(() => import("@/kit/notifications/notification-bell-body"))

/** Bell in the header. Opens a slide-over from the right with the latest notifications. */
export function NotificationDrawer({ user }: { user: User }) {
  const [open, setOpen] = useState(false)
  const { items, markRead } = useMyNotifications(user.id)
  const unread = items.filter((n) => !n.read)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon-lg" className="relative rounded-full" aria-label={`Notifications, ${unread.length} unread`} />}>
        <BellIcon />
        {unread.length > 0 && (
          <span key={unread.length} className="absolute end-1.5 top-1.5 grid min-w-4 animate-pop place-items-center rounded-full bg-primary px-1 text-[0.625rem] leading-4 font-semibold text-primary-foreground ring-2 ring-background" aria-hidden>
            {unread.length > 9 ? "9+" : unread.length}
          </span>
        )}
      </SheetTrigger>
      {/* The bell body is built for a popover: make room for the close button and let the list fill the full height. */}
      <SheetContent
        side="right"
        className="w-full gap-0 p-0 sm:max-w-sm [&_[data-slot=tabs]>div:first-child]:pe-12 [&_[data-slot=tabs-content]]:h-[calc(100dvh-8.25rem)]"
      >
        <SheetTitle className="sr-only">Notifications</SheetTitle>
        <Suspense fallback={<div className="h-[33rem]" />}>
          <Body
            recent={items.slice(0, 12)}
            unread={unread}
            onMarkRead={markRead}
            openItem={(item) => {
              setOpen(false)
              if (!item.read) markRead([item.id])
            }}
            close={() => setOpen(false)}
            viewAllHref={user.role === "customer" ? "/notifications" : homeFor(user.role)}
            settingsHref={user.role === "customer" ? "/account#prefs" : undefined}
            emptyDescription="Job updates and payment receipts show up here."
          />
        </Suspense>
      </SheetContent>
    </Sheet>
  )
}
