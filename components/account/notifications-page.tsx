"use client"

import { BriefcaseIcon, CreditCardIcon } from "lucide-react"

import { useMyNotifications } from "@/features/notifications/use-my-notifications"
import { type InboxCategory, NotificationsInbox } from "@/kit/notifications/notifications-inbox"

import { AccountShell } from "./account-shell"

export const NOTIFY_CATEGORIES: InboxCategory[] = [
  { id: "job", label: "Jobs", icon: BriefcaseIcon, tone: "info" },
  { id: "payment", label: "Payments", icon: CreditCardIcon, tone: "success" },
]

export function NotificationsPage() {
  return (
    <AccountShell title="Notifications" description="Offers accepted, pros on the way, finished jobs and payments.">
      {(user) => <Inbox userId={user.id} />}
    </AccountShell>
  )
}

function Inbox({ userId }: { userId: string }) {
  const { loaded, items, markRead } = useMyNotifications(userId)
  return <NotificationsInbox items={loaded ? items : undefined} loading={!loaded} categories={NOTIFY_CATEGORIES} onMarkRead={markRead} />
}
