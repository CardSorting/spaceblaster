"use client"

import { Button } from "@/components/ui/button"
import { type ControlSettings, type ControlScheme, controlSchemeDescriptions } from "@/lib/control-schemes"

interface ControlSettingsPanelProps {
  settings: ControlSettings
  onUpdateSettings: (settings: Partial<ControlSettings>) => void
  onClose: () => void
}

export function ControlSettingsPanel({ settings, onUpdateSettings, onClose }: ControlSettingsPanelProps) {
  return (
    <div className="control-settings-panel">
      <div className="control-settings-panel__content">
        <h2 className="control-settings-panel__title">Control Settings</h2>

        {/* Control Scheme Selection */}
        <div className="control-settings-panel__section">
          <h3>Control Scheme</h3>
          <div className="control-settings-panel__options">
            {Object.entries(controlSchemeDescriptions).map(([scheme, description]) => (
              <label key={scheme} className="control-settings-panel__option">
                <input
                  type="radio"
                  name="controlScheme"
                  value={scheme}
                  checked={settings.scheme === scheme}
                  onChange={(e) => onUpdateSettings({ scheme: e.target.value as ControlScheme })}
                />
                <div className="control-settings-panel__option-content">
                  <span className="control-settings-panel__option-title">
                    {scheme.charAt(0).toUpperCase() + scheme.slice(1).replace("-", " ")}
                  </span>
                  <span className="control-settings-panel__option-description">{description}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Joystick Settings */}
        {settings.scheme === "joystick" && (
          <>
            <div className="control-settings-panel__section">
              <h3>Joystick Size</h3>
              <div className="control-settings-panel__size-options">
                {["small", "medium", "large"].map((size) => (
                  <button
                    key={size}
                    className={`control-settings-panel__size-btn ${
                      settings.joystickSize === size ? "control-settings-panel__size-btn--active" : ""
                    }`}
                    onClick={() => onUpdateSettings({ joystickSize: size as any })}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-settings-panel__section">
              <h3>Fire Button Size</h3>
              <div className="control-settings-panel__size-options">
                {["small", "medium", "large"].map((size) => (
                  <button
                    key={size}
                    className={`control-settings-panel__size-btn ${
                      settings.fireButtonSize === size ? "control-settings-panel__size-btn--active" : ""
                    }`}
                    onClick={() => onUpdateSettings({ fireButtonSize: size as any })}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="control-settings-panel__section">
              <h3>Sensitivity</h3>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={settings.joystickSensitivity}
                onChange={(e) => onUpdateSettings({ joystickSensitivity: Number.parseFloat(e.target.value) })}
                className="control-settings-panel__slider"
              />
              <span>{settings.joystickSensitivity.toFixed(1)}x</span>
            </div>
          </>
        )}

        {/* General Settings */}
        <div className="control-settings-panel__section">
          <h3>General</h3>
          <label className="control-settings-panel__checkbox">
            <input
              type="checkbox"
              checked={settings.hapticFeedback}
              onChange={(e) => onUpdateSettings({ hapticFeedback: e.target.checked })}
            />
            <span>Haptic Feedback</span>
          </label>

          <label className="control-settings-panel__checkbox">
            <input
              type="checkbox"
              checked={settings.autoFire}
              onChange={(e) => onUpdateSettings({ autoFire: e.target.checked })}
            />
            <span>Auto Fire</span>
          </label>

          {settings.autoFire && (
            <div className="control-settings-panel__subsection">
              <label>Fire Rate: {settings.fireRate} shots/sec</label>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={settings.fireRate}
                onChange={(e) => onUpdateSettings({ fireRate: Number.parseInt(e.target.value) })}
                className="control-settings-panel__slider"
              />
            </div>
          )}
        </div>

        <div className="control-settings-panel__actions">
          <Button onClick={onClose} className="control-settings-panel__close-btn">
            Done
          </Button>
        </div>
      </div>
    </div>
  )
}
