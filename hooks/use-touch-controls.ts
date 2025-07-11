"use client"

import type React from "react"

import { useState, useCallback, useRef } from "react"

interface TouchState {
  isActive: boolean
  startX: number
  startY: number
  currentX: number
  currentY: number
  deltaX: number
  deltaY: number
}

export function useTouchControls() {
  const [touchState, setTouchState] = useState<TouchState>({
    isActive: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    deltaX: 0,
    deltaY: 0,
  })

  const touchStartTimeRef = useRef<number>(0)
  const lastTapTimeRef = useRef<number>(0)

  const handleTouchStart = useCallback((e: React.TouchEvent, gameAreaRect: DOMRect) => {
    e.preventDefault()
    const touch = e.touches[0]
    const x = touch.clientX - gameAreaRect.left
    const y = touch.clientY - gameAreaRect.top

    touchStartTimeRef.current = Date.now()

    setTouchState({
      isActive: true,
      startX: x,
      startY: y,
      currentX: x,
      currentY: y,
      deltaX: 0,
      deltaY: 0,
    })
  }, [])

  const handleTouchMove = useCallback(
    (e: React.TouchEvent, gameAreaRect: DOMRect) => {
      e.preventDefault()
      if (!touchState.isActive) return

      const touch = e.touches[0]
      const x = touch.clientX - gameAreaRect.left
      const y = touch.clientY - gameAreaRect.top

      setTouchState((prev) => ({
        ...prev,
        currentX: x,
        currentY: y,
        deltaX: x - prev.startX,
        deltaY: y - prev.startY,
      }))
    },
    [touchState.isActive],
  )

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault()
      const touchDuration = Date.now() - touchStartTimeRef.current
      const now = Date.now()
      const timeSinceLastTap = now - lastTapTimeRef.current

      // Detect tap vs drag
      const isTap = touchDuration < 200 && Math.abs(touchState.deltaX) < 10 && Math.abs(touchState.deltaY) < 10
      const isDoubleTap = isTap && timeSinceLastTap < 300

      if (isTap) {
        lastTapTimeRef.current = now
      }

      setTouchState((prev) => ({
        ...prev,
        isActive: false,
      }))

      return { isTap, isDoubleTap, touchDuration }
    },
    [touchState.deltaX, touchState.deltaY],
  )

  return {
    touchState,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  }
}
