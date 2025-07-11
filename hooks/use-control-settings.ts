"use client"

import { useState, useEffect } from "react"
import { type ControlSettings, defaultControlSettings } from "@/lib/control-schemes"

export function useControlSettings() {
  const [settings, setSettings] = useState<ControlSettings>(defaultControlSettings)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load settings from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("arcade-control-settings")
      if (saved) {
        try {
          setSettings({ ...defaultControlSettings, ...JSON.parse(saved) })
        } catch (error) {
          console.warn("Failed to load control settings:", error)
        }
      }
      setIsLoaded(true)
    }
  }, [])

  // Save settings to localStorage
  const updateSettings = (newSettings: Partial<ControlSettings>) => {
    const updated = { ...settings, ...newSettings }
    setSettings(updated)
    if (typeof window !== "undefined") {
      localStorage.setItem("arcade-control-settings", JSON.stringify(updated))
    }
  }

  return { settings, updateSettings, isLoaded }
}
