"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

import type { InboxNotification } from "@/kit/notifications/notifications-inbox"
import { demoNotifications } from "@/lib/demo-customer"

/** A notification for one signed-in user. The bell drawer and /notifications page arrive in Milestone 5. */
export type UserNotification = Omit<InboxNotification, "icon"> & {
  userId: string
}

interface NotificationState {
  items: UserNotification[]
  add: (n: Omit<UserNotification, "id" | "read" | "at">) => void
  markRead: (userId: string, ids: string[] | "all") => void
}

export const useNotifications = create<NotificationState>()(
  persist(
    (set) => ({
      items: demoNotifications(),
      add: (n) =>
        set((s) => ({
          items: [
            {
              ...n,
              id: `n${Date.now().toString(36)}`,
              read: false,
              at: new Date().toISOString(),
            },
            ...s.items,
          ],
        })),
      markRead: (userId, ids) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.userId === userId && (ids === "all" || ids.includes(i.id))
              ? { ...i, read: true }
              : i
          ),
        })),
    }),
    // v1 adds the demo customer's notifications (old saved data resets once).
    { name: "homehelp-notifications", version: 1, skipHydration: true, migrate: () => ({ items: demoNotifications() }) as never }
  )
)
