"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ControlSettingsPanel } from "@/components/controls/control-settings-panel"
import { useControlSettings } from "@/hooks/use-control-settings"

interface MenuScreenProps {
  highScore: number
  onStartGame: () => void
}

export function MenuScreen({ highScore, onStartGame }: MenuScreenProps) {
  const [showControlSettings, setShowControlSettings] = useState(false)
  const { settings, updateSettings, isLoaded } = useControlSettings()

  return (
    <div className="menu-screen">
      <div className="menu-screen__content">
        <h1 className="menu-screen__title">
          <span className="menu-screen__title-main">SPACE</span>
          <span className="menu-screen__title-sub">BLASTER</span>
        </h1>

        <div className="menu-screen__subtitle">Classic Arcade Action</div>

        <Button onClick={onStartGame} className="menu-screen__start-btn" size="lg">
          <span>START GAME</span>
          <div className="menu-screen__start-btn-glow" />
        </Button>

        <Button
          onClick={() => setShowControlSettings(true)}
          className="menu-screen__controls-btn"
          variant="outline"
          size="lg"
        >
          CONTROLS
        </Button>

        {highScore > 0 && (
          <div className="menu-screen__high-score">
            <span className="menu-screen__high-score-label">High Score</span>
            <span className="menu-screen__high-score-value">{highScore.toLocaleString()}</span>
          </div>
        )}

        {isLoaded && (
          <div className="menu-screen__controls">
            <div className="menu-screen__control-group">
              <h3>Current Scheme</h3>
              <p>{settings.scheme.charAt(0).toUpperCase() + settings.scheme.slice(1).replace("-", " ")}</p>
            </div>
          </div>
        )}
      </div>

      {showControlSettings && (
        <ControlSettingsPanel
          settings={settings}
          onUpdateSettings={updateSettings}
          onClose={() => setShowControlSettings(false)}
        />
      )}
    </div>
  )
}
