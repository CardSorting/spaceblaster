"use client"

import type React from "react"
import { useCallback } from "react"
import { useHapticFeedback } from "@/hooks/use-haptic-feedback"

interface SplitScreenControlsProps {
  hapticEnabled: boolean
  onMove: (deltaX: number) => void
  onFire: () => void
  gameWidth: number
  gameHeight: number
}

export function SplitScreenControls({
  hapticEnabled,
  onMove,
  onFire,
  gameWidth,
  gameHeight,
}: SplitScreenControlsProps) {
  const { lightTap, mediumTap } = useHapticFeedback()

  const handleTouchStart = useCallback(
    (e: React.TouchEvent, side: "left" | "right") => {
      e.preventDefault()
      const touch = e.touches[0]
      const rect = e.currentTarget.getBoundingClientRect()
      const x = touch.clientX - rect.left

      if (side === "left") {
        // Movement side - calculate relative position
        const centerX = rect.width / 2
        const deltaX = (x - centerX) / centerX // -1 to 1
        onMove(deltaX)
        lightTap(hapticEnabled)
      } else {
        // Fire side
        onFire()
        mediumTap(hapticEnabled)
      }
    },
    [hapticEnabled, lightTap, mediumTap, onMove, onFire],
  )

  const handleTouchMove = useCallback(
    (e: React.TouchEvent, side: "left" | "right") => {
      e.preventDefault()
      if (side === "left" && e.touches.length > 0) {
        const touch = e.touches[0]
        const rect = e.currentTarget.getBoundingClientRect()
        const x = touch.clientX - rect.left
        const centerX = rect.width / 2
        const deltaX = (x - centerX) / centerX // -1 to 1
        onMove(deltaX)
      }
    },
    [onMove],
  )

  const handleTouchEnd = useCallback(() => {
    onMove(0) // Stop movement
  }, [onMove])

  return (
    <div className="split-screen-controls">
      {/* Left side - Movement */}
      <div
        className="split-screen-controls__movement"
        onTouchStart={(e) => handleTouchStart(e, "left")}
        onTouchMove={(e) => handleTouchMove(e, "left")}
        onTouchEnd={handleTouchEnd}
      >
        <div className="split-screen-controls__label">
          <span>MOVE</span>
          <div className="split-screen-controls__arrows">← →</div>
        </div>
      </div>

      {/* Right side - Fire */}
      <div className="split-screen-controls__fire" onTouchStart={(e) => handleTouchStart(e, "right")}>
        <div className="split-screen-controls__label">
          <span>FIRE</span>
          <div className="split-screen-controls__icon">🚀</div>
        </div>
      </div>
    </div>
  )
}
