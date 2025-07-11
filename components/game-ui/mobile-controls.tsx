"use client"

import { Button } from "@/components/ui/button"

interface MobileControlsProps {
  onShoot: () => void
  onPause: () => void
  isPaused: boolean
}

export function MobileControls({ onShoot, onPause, isPaused }: MobileControlsProps) {
  return (
    <div className="mobile-controls">
      <Button
        className="mobile-controls__shoot-btn"
        onTouchStart={(e) => {
          e.preventDefault()
          onShoot()
        }}
        aria-label="Shoot"
      >
        <span className="mobile-controls__shoot-icon">🚀</span>
        <span className="mobile-controls__shoot-text">FIRE</span>
      </Button>

      <Button
        className="mobile-controls__pause-btn bg-transparent"
        onClick={onPause}
        variant="outline"
        aria-label={isPaused ? "Resume" : "Pause"}
      >
        {isPaused ? "▶" : "⏸"}
      </Button>
    </div>
  )
}
