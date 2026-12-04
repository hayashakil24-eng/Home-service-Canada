"use client"

import { useEffect, useState } from "react"

import { useNotifications } from "./store"

/** The signed-in user's notifications (newest first), after the saved list has loaded. */
export function useMyNotifications(userId: string | undefined) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    void useNotifications.persist.rehydrate()?.then(() => setLoaded(true))
  }, [])
  const all = useNotifications((s) => s.items)
  const markRead = useNotifications((s) => s.markRead)
  const items = userId ? all.filter((n) => n.userId === userId) : []
  return {
    loaded,
    items,
    markRead: (ids: string[] | "all") => userId && markRead(userId, ids),
  }
}
