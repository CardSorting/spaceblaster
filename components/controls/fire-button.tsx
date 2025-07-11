"use client"

import type React from "react"
import { useState, useCallback } from "react"
import { useHapticFeedback } from "@/hooks/use-haptic-feedback"

interface FireButtonProps {
  size: "small" | "medium" | "large"
  position: "bottom-left" | "bottom-right"
  hapticEnabled: boolean
  autoFire: boolean
  fireRate: number
  onFire: () => void
  className?: string
}

const sizeMap = {
  small: 60,
  medium: 80,
  large: 100,
}

export function FireButton({
  size,
  position,
  hapticEnabled,
  autoFire,
  fireRate,
  onFire,
  className = "",
}: FireButtonProps) {
  const { mediumTap } = useHapticFeedback()
  const [isPressed, setIsPressed] = useState(false)
  const [autoFireInterval, setAutoFireInterval] = useState<NodeJS.Timeout | null>(null)

  const buttonSize = sizeMap[size]

  const startFiring = useCallback(() => {
    setIsPressed(true)
    onFire()
    mediumTap(hapticEnabled)

    if (autoFire) {
      const interval = setInterval(() => {
        onFire()
        mediumTap(hapticEnabled)
      }, 1000 / fireRate)
      setAutoFireInterval(interval)
    }
  }, [autoFire, fireRate, hapticEnabled, mediumTap, onFire])

  const stopFiring = useCallback(() => {
    setIsPressed(false)
    if (autoFireInterval) {
      clearInterval(autoFireInterval)
      setAutoFireInterval(null)
    }
  }, [autoFireInterval])

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault()
    startFiring()
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault()
    stopFiring()
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    startFiring()

    const handleMouseUp = () => {
      stopFiring()
      document.removeEventListener("mouseup", handleMouseUp)
    }

    document.addEventListener("mouseup", handleMouseUp)
  }

  const positionClasses = {
    "bottom-left": "fire-button--bottom-left",
    "bottom-right": "fire-button--bottom-right",
  }

  return (
    <button
      className={`fire-button ${positionClasses[position]} ${isPressed ? "fire-button--pressed" : ""} ${className}`}
      style={{
        width: buttonSize,
        height: buttonSize,
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onMouseDown={handleMouseDown}
      aria-label="Fire weapon"
    >
      <div className="fire-button__icon">🚀</div>
      <div className="fire-button__ripple" />
    </button>
  )
}
