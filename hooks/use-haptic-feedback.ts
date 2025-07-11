"use client"

import { useCallback } from "react"

export function useHapticFeedback() {
  const vibrate = useCallback((pattern: number | number[], enabled = true) => {
    if (!enabled || typeof window === "undefined" || !navigator.vibrate) return

    try {
      navigator.vibrate(pattern)
    } catch (error) {
      // Silently fail if vibration is not supported
    }
  }, [])

  const lightTap = useCallback((enabled = true) => vibrate(10, enabled), [vibrate])
  const mediumTap = useCallback((enabled = true) => vibrate(25, enabled), [vibrate])
  const heavyTap = useCallback((enabled = true) => vibrate(50, enabled), [vibrate])
  const doubleTap = useCallback((enabled = true) => vibrate([25, 50, 25], enabled), [vibrate])

  return { vibrate, lightTap, mediumTap, heavyTap, doubleTap }
}
