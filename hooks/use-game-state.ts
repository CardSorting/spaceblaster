"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { getGameConfig } from "@/lib/game-config"

export interface GameObject {
  x: number
  y: number
  width: number
  height: number
  speed: number
}

export interface Bullet extends GameObject {
  id: number
}

export interface Enemy extends GameObject {
  id: number
  type: "basic" | "fast" | "tank"
}

export interface Player extends GameObject {
  lives: number
}

export interface GameState {
  status: "menu" | "playing" | "paused" | "gameOver"
  score: number
  highScore: number
  level: number
  player: Player
  bullets: Bullet[]
  enemies: Enemy[]
}

export function useGameState() {
  const config = getGameConfig()

  const [gameState, setGameState] = useState<GameState["status"]>("menu")
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(0)
  const [isStateLoaded, setIsStateLoaded] = useState(false)
  const [level, setLevel] = useState(1)

  const [player, setPlayer] = useState<Player>({
    ...config.player.startPosition,
    ...config.player.size,
    speed: config.player.speed,
    lives: 3,
  })

  const [bullets, setBullets] = useState<Bullet[]>([])
  const [enemies, setEnemies] = useState<Enemy[]>([])

  const bulletIdRef = useRef(0)
  const enemyIdRef = useRef(0)
  const lastEnemySpawnRef = useRef(0)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedHighScore = localStorage.getItem("arcade-high-score")
      if (savedHighScore) {
        setHighScore(Number.parseInt(savedHighScore, 10))
      }
      setIsStateLoaded(true)
    }
  }, [])

  const updateHighScore = useCallback(
    (newScore: number) => {
      if (newScore > highScore) {
        setHighScore(newScore)
        if (typeof window !== "undefined") {
          localStorage.setItem("arcade-high-score", newScore.toString())
        }
      }
    },
    [highScore],
  )

  const resetGame = useCallback(() => {
    const config = getGameConfig()
    setGameState("menu")
    setScore(0)
    setLevel(1)
    setPlayer({
      ...config.player.startPosition,
      ...config.player.size,
      speed: config.player.speed,
      lives: 3,
    })
    setBullets([])
    setEnemies([])
    bulletIdRef.current = 0
    enemyIdRef.current = 0
    lastEnemySpawnRef.current = 0
  }, [])

  const startGame = useCallback(() => {
    resetGame()
    setGameState("playing")
    lastEnemySpawnRef.current = Date.now()
  }, [resetGame])

  const pauseGame = useCallback(() => {
    setGameState(gameState === "paused" ? "playing" : "paused")
  }, [gameState])

  const gameOver = useCallback(() => {
    setGameState("gameOver")
    updateHighScore(score)
  }, [score, updateHighScore])

  return {
    // State
    gameState,
    score,
    highScore,
    isStateLoaded,
    level,
    player,
    bullets,
    enemies,

    // Refs
    bulletIdRef,
    enemyIdRef,
    lastEnemySpawnRef,

    // Actions
    setGameState,
    setScore,
    setLevel,
    setPlayer,
    setBullets,
    setEnemies,
    startGame,
    pauseGame,
    resetGame,
    gameOver,
    updateHighScore,
  }
}
