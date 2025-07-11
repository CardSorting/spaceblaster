export type ControlScheme = "joystick" | "split-screen" | "gesture" | "auto-fire"

export interface ControlSettings {
  scheme: ControlScheme
  joystickSize: "small" | "medium" | "large"
  fireButtonSize: "small" | "medium" | "large"
  hapticFeedback: boolean
  autoFire: boolean
  fireRate: number // shots per second
  joystickSensitivity: number
  joystickPosition: "bottom-left" | "bottom-right"
  fireButtonPosition: "bottom-left" | "bottom-right"
}

export const defaultControlSettings: ControlSettings = {
  scheme: "joystick",
  joystickSize: "medium",
  fireButtonSize: "medium",
  hapticFeedback: true,
  autoFire: false,
  fireRate: 3,
  joystickSensitivity: 1,
  joystickPosition: "bottom-left",
  fireButtonPosition: "bottom-right",
}

export const controlSchemeDescriptions = {
  joystick: "Virtual joystick for movement + fire button",
  "split-screen": "Left side to move, right side to shoot",
  gesture: "Drag to move, tap empty space to shoot",
  "auto-fire": "Touch to move, automatic shooting",
}
