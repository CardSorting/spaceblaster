"use client"

import { useState, useCallback, useRef } from "react"

interface JoystickState {
  isActive: boolean
  centerX: number
  centerY: number
  knobX: number
  knobY: number
  deltaX: number
  deltaY: number
  distance: number
  angle: number
  force: number // 0-1
}

interface UseVirtualJoystickProps {
  maxDistance?: number
  sensitivity?: number
  deadZone?: number
}

export function useVirtualJoystick({
  maxDistance = 50,
  sensitivity = 1,
  deadZone = 0.1,
}: UseVirtualJoystickProps = {}) {
  const [joystickState, setJoystickState] = useState<JoystickState>({
    isActive: false,
    centerX: 0,
    centerY: 0,
    knobX: 0,
    knobY: 0,
    deltaX: 0,
    deltaY: 0,
    distance: 0,
    angle: 0,
    force: 0,
  })

  const joystickRef = useRef<HTMLDivElement>(null)

  const handleStart = useCallback(
    (clientX: number, clientY: number) => {
      if (!joystickRef.current) return

      const rect = joystickRef.current.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      setJoystickState((prev) => ({
        ...prev,
        isActive: true,
        centerX,
        centerY,
        knobX: centerX,
        knobY: centerY,
        deltaX: 0,
        deltaY: 0,
        distance: 0,
        angle: 0,
        force: 0,
      }))
    },
    [joystickRef],
  )

  const handleMove = useCallback(
    (clientX: number, clientY: number) => {
      if (!joystickState.isActive) return

      const deltaX = clientX - joystickState.centerX
      const deltaY = clientY - joystickState.centerY
      const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
      const angle = Math.atan2(deltaY, deltaX)

      // Constrain to max distance
      const constrainedDistance = Math.min(distance, maxDistance)
      const force = Math.max(0, (constrainedDistance / maxDistance - deadZone) / (1 - deadZone))

      const knobX = joystickState.centerX + Math.cos(angle) * constrainedDistance
      const knobY = joystickState.centerY + Math.sin(angle) * constrainedDistance

      // Apply sensitivity
      const normalizedX = Math.cos(angle) * force * sensitivity
      const normalizedY = Math.sin(angle) * force * sensitivity

      setJoystickState((prev) => ({
        ...prev,
        knobX,
        knobY,
        deltaX: normalizedX,
        deltaY: normalizedY,
        distance: constrainedDistance,
        angle,
        force,
      }))
    },
    [joystickState.isActive, joystickState.centerX, joystickState.centerY, maxDistance, sensitivity, deadZone],
  )

  const handleEnd = useCallback(() => {
    setJoystickState((prev) => ({
      ...prev,
      isActive: false,
      knobX: prev.centerX,
      knobY: prev.centerY,
      deltaX: 0,
      deltaY: 0,
      distance: 0,
      angle: 0,
      force: 0,
    }))
  }, [])

  return {
    joystickState,
    joystickRef,
    handleStart,
    handleMove,
    handleEnd,
  }
}
