"use client"

interface HUDProps {
  score: number
  lives: number
  level: number
  isPaused: boolean
  isMuted: boolean
  onPause: () => void
  onMute: () => void
}

export function HUD({ score, lives, level, isPaused, isMuted, onPause, onMute }: HUDProps) {
  return (
    <div className="hud">
      <div className="hud__top">
        <div className="hud__score">
          <span className="hud__label">Score</span>
          <span className="hud__value">{score.toLocaleString()}</span>
        </div>

        <button className="hud__pause-btn" onClick={onPause} aria-label={isPaused ? "Resume game" : "Pause game"}>
          {isPaused ? "▶" : "⏸"}
        </button>

        <button className="hud__mute-btn" onClick={onMute} aria-label={isMuted ? "Unmute audio" : "Mute audio"}>
          {isMuted ? "🔇" : "🔊"}
        </button>

        <div className="hud__level">
          <span className="hud__label">Level</span>
          <span className="hud__value">{level}</span>
        </div>
      </div>

      <div className="hud__lives">
        <span className="hud__label">Lives</span>
        <div className="hud__lives-container">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className={`hud__life ${i < lives ? "hud__life--active" : "hud__life--inactive"}`}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
    </div>
  )
}
