"use client"

import { useEffect, useState } from "react"

/** true for 2.5 seconds after `flash()`; used for "Saved" messages. */
export function useFlash() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!on) return
    const t = setTimeout(() => setOn(false), 2500)
    return () => clearTimeout(t)
  }, [on])
  return [on, () => setOn(true)] as const
}
