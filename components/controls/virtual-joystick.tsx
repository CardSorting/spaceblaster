"use client"

import type React from "react"
import { useEffect, useRef } from "react"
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
  const elementRef = useRef<HTMLDivElement>(null)

  const { joystickState, joystickRef, handleStart, handleMove, handleEnd } = useVirtualJoystick({
    maxDistance,
    sensitivity,
    deadZone: 0.15,
  })

  // Emit movement data
  useEffect(() => {
    onMove(joystickState.deltaX, joystickState.deltaY, joystickState.force)
  }, [joystickState.deltaX, joystickState.deltaY, joystickState.force, onMove])

  // Set up non-passive touch event listeners
  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault()
      const touch = e.touches[0]
      handleStart(touch.clientX, touch.clientY)
      lightTap(hapticEnabled)
    }

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      if (e.touches.length > 0) {
        const touch = e.touches[0]
        handleMove(touch.clientX, touch.clientY)
      }
    }

    const handleTouchEnd = (e: TouchEvent) => {
      e.preventDefault()
      handleEnd()
    }

    element.addEventListener("touchstart", handleTouchStart, { passive: false })
    element.addEventListener("touchmove", handleTouchMove, { passive: false })
    element.addEventListener("touchend", handleTouchEnd, { passive: false })

    return () => {
      element.removeEventListener("touchstart", handleTouchStart)
      element.removeEventListener("touchmove", handleTouchMove)
      element.removeEventListener("touchend", handleTouchEnd)
    }
  }, [handleStart, handleMove, handleEnd, lightTap, hapticEnabled])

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
      ref={(node) => {
        joystickRef.current = node
        elementRef.current = node
      }}
      className={`virtual-joystick ${positionClasses[position]} ${className}`}
      style={{
        width: containerSize,
        height: containerSize,
      }}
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
