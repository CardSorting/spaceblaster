"use client"

import type React from "react"
import { useState, useCallback, useRef } from "react"
import { useHapticFeedback } from "@/hooks/use-haptic-feedback"

interface GestureControlsProps {
  hapticEnabled: boolean
  onMove: (deltaX: number) => void
  onFire: () => void
  gameWidth: number
  gameHeight: number
}

interface TouchState {
  isMoving: boolean
  startX: number
  lastX: number
  movementZone: "left" | "right" | "center"
}

export function GestureControls({ hapticEnabled, onMove, onFire, gameWidth, gameHeight }: GestureControlsProps) {
  const { lightTap, mediumTap } = useHapticFeedback()
  const [touchState, setTouchState] = useState<TouchState>({
    isMoving: false,
    startX: 0,
    lastX: 0,
    movementZone: "center",
  })

  const touchStartTime = useRef<number>(0)
  const movementThreshold = 10 // pixels

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      const touch = e.touches[0]
      const rect = e.currentTarget.getBoundingClientRect()
      const x = touch.clientX - rect.left

      touchStartTime.current = Date.now()

      // Determine movement zone
      const zoneWidth = rect.width / 3
      let zone: "left" | "right" | "center" = "center"
      if (x < zoneWidth) zone = "left"
      else if (x > zoneWidth * 2) zone = "right"

      setTouchState({
        isMoving: false,
        startX: x,
        lastX: x,
        movementZone: zone,
      })

      lightTap(hapticEnabled)
    },
    [hapticEnabled, lightTap],
  )

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      if (e.touches.length === 0) return

      const touch = e.touches[0]
      const rect = e.currentTarget.getBoundingClientRect()
      const x = touch.clientX - rect.left

      const deltaX = x - touchState.startX
      const isMoving = Math.abs(deltaX) > movementThreshold

      if (isMoving) {
        setTouchState((prev) => ({ ...prev, isMoving: true, lastX: x }))

        // Calculate movement delta (-1 to 1)
        const centerX = rect.width / 2
        const normalizedDelta = (x - centerX) / centerX
        onMove(Math.max(-1, Math.min(1, normalizedDelta)))
      }
    },
    [touchState.startX, onMove],
  )

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      const touchDuration = Date.now() - touchStartTime.current

      // If it was a quick tap without movement, fire
      if (!touchState.isMoving && touchDuration < 200) {
        onFire()
        mediumTap(hapticEnabled)
      }

      // Stop movement
      onMove(0)
      setTouchState((prev) => ({ ...prev, isMoving: false }))
    },
    [touchState.isMoving, onFire, onMove, hapticEnabled, mediumTap],
  )

  return (
    <div
      className="gesture-controls"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="gesture-controls__instructions">
        <div className="gesture-controls__instruction">
          <span>Drag to move</span>
        </div>
        <div className="gesture-controls__instruction">
          <span>Tap to shoot</span>
        </div>
      </div>

      {/* Visual feedback zones */}
      <div className="gesture-controls__zones">
        <div className="gesture-controls__zone gesture-controls__zone--left">
          <span>←</span>
        </div>
        <div className="gesture-controls__zone gesture-controls__zone--center">
          <span>TAP</span>
        </div>
        <div className="gesture-controls__zone gesture-controls__zone--right">
          <span>→</span>
        </div>
      </div>
    </div>
  )
}
