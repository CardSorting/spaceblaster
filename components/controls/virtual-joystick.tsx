"use client"

import type React from "react"
import { useEffect } from "react"
import { useVirtualJoystick } from "@/hooks/use-virtual-joystick"
import { useHapticFeedback } from "@/hooks/use-haptic-feedback"

interface VirtualJoystickProps {
  size: "small" | "medium" | "large"
  position: "bottom-left" | "bottom-right"
  sensitivity: number
  hapticEnabled: boolean
  onMove: (deltaX: number, deltaY: number, force: number) => void
  className?: string
}

const sizeMap = {
  small: { container: 80, knob: 24 },
  medium: { container: 100, knob: 32 },
  large: { container: 120, knob: 40 },
}

export function VirtualJoystick({
  size,
  position,
  sensitivity,
  hapticEnabled,
  onMove,
  className = "",
}: VirtualJoystickProps) {
  const { lightTap } = useHapticFeedback()
  const { container: containerSize, knob: knobSize } = sizeMap[size]
  const maxDistance = (containerSize - knobSize) / 2

  const { joystickState, joystickRef, handleStart, handleMove, handleEnd } = useVirtualJoystick({
    maxDistance,
    sensitivity,
    deadZone: 0.15,
  })

  // Emit movement data
  useEffect(() => {
    onMove(joystickState.deltaX, joystickState.deltaY, joystickState.force)
  }, [joystickState.deltaX, joystickState.deltaY, joystickState.force, onMove])

  // Handle touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault()
    const touch = e.touches[0]
    handleStart(touch.clientX, touch.clientY)
    lightTap(hapticEnabled)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault()
    if (e.touches.length > 0) {
      const touch = e.touches[0]
      handleMove(touch.clientX, touch.clientY)
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault()
    handleEnd()
  }

  // Handle mouse events for desktop testing
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    handleStart(e.clientX, e.clientY)

    const handleMouseMove = (e: MouseEvent) => {
      handleMove(e.clientX, e.clientY)
    }

    const handleMouseUp = () => {
      handleEnd()
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
  }

  const positionClasses = {
    "bottom-left": "virtual-joystick--bottom-left",
    "bottom-right": "virtual-joystick--bottom-right",
  }

  return (
    <div
      ref={joystickRef}
      className={`virtual-joystick ${positionClasses[position]} ${className}`}
      style={{
        width: containerSize,
        height: containerSize,
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
    >
      {/* Joystick Base */}
      <div className="virtual-joystick__base" />

      {/* Joystick Knob */}
      <div
        className="virtual-joystick__knob"
        style={{
          width: knobSize,
          height: knobSize,
          transform: joystickState.isActive
            ? `translate(${joystickState.knobX - joystickState.centerX}px, ${joystickState.knobY - joystickState.centerY}px)`
            : "translate(0, 0)",
        }}
      />

      {/* Force Indicator */}
      {joystickState.force > 0 && (
        <div
          className="virtual-joystick__force-indicator"
          style={{
            opacity: joystickState.force,
            transform: `scale(${1 + joystickState.force * 0.2})`,
          }}
        />
      )}
    </div>
  )
}
