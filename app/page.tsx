"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useGameState } from "@/hooks/use-game-state"
import { useControlSettings } from "@/hooks/use-control-settings"
import { useSoundEffects } from "@/hooks/use-sound-effects"
import { getGameConfig } from "@/lib/game-config"
import { HUD } from "@/components/game-ui/hud"
import { MenuScreen } from "@/components/game-ui/menu-screen"
import { GameOverScreen } from "@/components/game-ui/game-over-screen"
import { VirtualJoystick } from "@/components/controls/virtual-joystick"
import { FireButton } from "@/components/controls/fire-button"
import { SplitScreenControls } from "@/components/controls/split-screen-controls"
import { GestureControls } from "@/components/controls/gesture-controls"

export default function ArcadeGame() {
  const gameAreaRef = useRef<HTMLDivElement>(null)
  const animationFrameRef = useRef<number>(0)
  const autoFireIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({})
  const [isMobile, setIsMobile] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [playerMovement, setPlayerMovement] = useState({ deltaX: 0, force: 0 })
  const [stars, setStars] = useState<Array<{ left: string; top: string; animationDelay: string }>>([])

  const { settings } = useControlSettings()
  const soundEffects = useSoundEffects()

  const {
    gameState,
    score,
    highScore,
    isStateLoaded,
    level,
    player,
    bullets,
    enemies,
    bulletIdRef,
    enemyIdRef,
    lastEnemySpawnRef,
    setPlayer,
    setBullets,
    setEnemies,
    setScore,
    startGame,
    pauseGame,
    resetGame,
    gameOver,
  } = useGameState()

  // Initialize stars (client-side only to avoid hydration mismatch)
  useEffect(() => {
    const starData = Array.from({ length: 50 }).map(() => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 2}s`,
    }))
    setStars(starData)
  }, [])

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // Collision detection
  const checkCollision = useCallback((obj1: any, obj2: any) => {
    return (
      obj1.x < obj2.x + obj2.width &&
      obj1.x + obj1.width > obj2.x &&
      obj1.y < obj2.y + obj2.height &&
      obj1.y + obj1.height > obj2.y
    )
  }, [])

  // Spawn enemy
  const spawnEnemy = useCallback(() => {
    const config = getGameConfig()
    const types: Array<"basic" | "fast" | "tank"> = ["basic", "fast", "tank"]
    const type = types[Math.floor(Math.random() * types.length)]
    const enemyConfig = config.enemies.types[type]

    const enemy = {
      id: enemyIdRef.current++,
      x: Math.random() * (config.dimensions.width - enemyConfig.size.width),
      y: -enemyConfig.size.height,
      ...enemyConfig.size,
      speed: enemyConfig.speed,
      type,
    }

    setEnemies((prev) => [...prev, enemy])
  }, [setEnemies, enemyIdRef])

  // Shoot bullet
  const shoot = useCallback(() => {
    const config = getGameConfig()
    setBullets((prev) => [
      ...prev,
      {
        id: bulletIdRef.current++,
        x: player.x + player.width / 2 - config.bullets.size.width / 2,
        y: player.y,
        ...config.bullets.size,
        speed: config.bullets.speed,
      },
    ])
    soundEffects.playFireSound()
  }, [player.x, player.y, setBullets, bulletIdRef, soundEffects])

  // Auto-fire setup
  useEffect(() => {
    if (gameState === "playing" && settings.autoFire) {
      autoFireIntervalRef.current = setInterval(() => {
        shoot()
      }, 1000 / settings.fireRate)
    } else if (autoFireIntervalRef.current) {
      clearInterval(autoFireIntervalRef.current)
      autoFireIntervalRef.current = null
    }

    return () => {
      if (autoFireIntervalRef.current) {
        clearInterval(autoFireIntervalRef.current)
      }
    }
  }, [gameState, settings.autoFire, settings.fireRate, shoot])

  // Control handlers
  const handleJoystickMove = useCallback((deltaX: number, deltaY: number, force: number) => {
    setPlayerMovement({ deltaX, force })
  }, [])

  const handleSplitScreenMove = useCallback((deltaX: number) => {
    setPlayerMovement({ deltaX, force: Math.abs(deltaX) })
  }, [])

  const handleGestureMove = useCallback((deltaX: number) => {
    setPlayerMovement({ deltaX, force: Math.abs(deltaX) })
  }, [])

  // Mute handler
  const handleMute = useCallback(() => {
    setIsMuted((prev) => {
      const newMuted = !prev
      if (newMuted) {
        soundEffects.mute()
      } else {
        soundEffects.unmute()
      }
      return newMuted
    })
  }, [soundEffects])

  // Game loop
  useEffect(() => {
    if (gameState !== "playing") return

    const config = getGameConfig()

    const gameLoop = () => {
      // Move player
      setPlayer((prev) => {
        let newX = prev.x

        // Keyboard controls
        if (keys["ArrowLeft"] || keys["a"] || keys["A"]) newX -= prev.speed
        if (keys["ArrowRight"] || keys["d"] || keys["D"]) newX += prev.speed

        // Mobile controls
        if (isMobile && playerMovement.force > 0) {
          newX += playerMovement.deltaX * prev.speed * playerMovement.force
        }

        // Keep player in bounds
        newX = Math.max(0, Math.min(config.dimensions.width - prev.width, newX))

        return { ...prev, x: newX }
      })

      // Move bullets
      setBullets((prev) =>
        prev.map((bullet) => ({ ...bullet, y: bullet.y - bullet.speed })).filter((bullet) => bullet.y > -bullet.height),
      )

      // Move enemies
      setEnemies((prev) =>
        prev
          .map((enemy) => ({ ...enemy, y: enemy.y + enemy.speed }))
          .filter((enemy) => enemy.y < config.dimensions.height + enemy.height),
      )

      // Spawn enemies
      const now = Date.now()
      if (now - lastEnemySpawnRef.current > config.enemies.spawnRate) {
        spawnEnemy()
        lastEnemySpawnRef.current = now
      }

      // Check for all collisions
      let scoreToAdd = 0
      const enemiesToRemove = new Set<number>()
      const bulletsToRemove = new Set<number>()

      // Use the latest bullet and enemy states for collision detection
      setBullets((prevBullets) => {
        setEnemies((prevEnemies) => {
          const currentBullets = prevBullets
          const currentEnemies = prevEnemies

          // Check bullet-enemy collisions
          for (const bullet of currentBullets) {
            for (const enemy of currentEnemies) {
              if (enemiesToRemove.has(enemy.id)) continue

              if (checkCollision(bullet, enemy)) {
                const points = config.enemies.types[enemy.type].points
                scoreToAdd += points
                enemiesToRemove.add(enemy.id)
                bulletsToRemove.add(bullet.id)
                break // Next bullet
              }
            }
          }

          // Check player-enemy collisions
          for (const enemy of currentEnemies) {
            if (enemiesToRemove.has(enemy.id)) continue

            if (checkCollision(player, enemy)) {
              enemiesToRemove.add(enemy.id)
              setPlayer((prev) => {
                const newLives = prev.lives - 1
                if (newLives <= 0) {
                  gameOver()
                }
                return { ...prev, lives: newLives }
              })
            }
          }

          // Apply updates if there were any collisions
          if (enemiesToRemove.size > 0 || bulletsToRemove.size > 0) {
            if (scoreToAdd > 0 || enemiesToRemove.size > bulletsToRemove.size) {
              soundEffects.playCollisionSound()
            }
            if (scoreToAdd > 0) {
              setScore((prev) => prev + scoreToAdd)
            }
            // Return the updated list of enemies
            return prevEnemies.filter((enemy) => !enemiesToRemove.has(enemy.id))
          }
          return prevEnemies
        })

        // Return the updated list of bullets
        return prevBullets.filter((bullet) => !bulletsToRemove.has(bullet.id))
      })

      animationFrameRef.current = requestAnimationFrame(gameLoop)
    }

    animationFrameRef.current = requestAnimationFrame(gameLoop)

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [
    gameState,
    keys,
    playerMovement,
    player,
    isMobile,
    checkCollision,
    spawnEnemy,
    setPlayer,
    setBullets,
    setEnemies,
    setScore,
    gameOver,
    lastEnemySpawnRef,
    soundEffects,
  ])

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeys((prev) => ({ ...prev, [e.key]: true }))
      if ((e.key === " " || e.key === "Enter") && gameState === "playing" && !settings.autoFire) {
        e.preventDefault()
        shoot()
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      setKeys((prev) => ({ ...prev, [e.key]: false }))
    }

    window.addEventListener("keydown", handleKeyDown)
    window.addEventListener("keyup", handleKeyUp)

    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("keyup", handleKeyUp)
    }
  }, [gameState, shoot, settings.autoFire])

  // Theme music control based on game state
  useEffect(() => {
    if (gameState === "playing") {
      soundEffects.playThemeMusic()
    } else {
      soundEffects.stopThemeMusic()
    }
  }, [gameState, soundEffects])

  // Level progression sound
  useEffect(() => {
    if (level > 1) {
      soundEffects.playPowerUpSound()
    }
  }, [level, soundEffects])

  const config = getGameConfig()

  // Render appropriate controls based on scheme
  const renderMobileControls = () => {
    if (!isMobile || gameState !== "playing") return null

    switch (settings.scheme) {
      case "joystick":
        return (
          <>
            <VirtualJoystick
              size={settings.joystickSize}
              position={settings.joystickPosition}
              sensitivity={settings.joystickSensitivity}
              hapticEnabled={settings.hapticFeedback}
              onMove={handleJoystickMove}
            />
            {!settings.autoFire && (
              <FireButton
                size={settings.fireButtonSize}
                position={settings.fireButtonPosition}
                hapticEnabled={settings.hapticFeedback}
                autoFire={settings.autoFire}
                fireRate={settings.fireRate}
                onFire={shoot}
              />
            )}
          </>
        )

      case "split-screen":
        return (
          <SplitScreenControls
            hapticEnabled={settings.hapticFeedback}
            onMove={handleSplitScreenMove}
            onFire={shoot}
            gameWidth={config.dimensions.width}
            gameHeight={config.dimensions.height}
          />
        )

      case "gesture":
        return (
          <GestureControls
            hapticEnabled={settings.hapticFeedback}
            onMove={handleGestureMove}
            onFire={shoot}
            gameWidth={config.dimensions.width}
            gameHeight={config.dimensions.height}
          />
        )

      case "auto-fire":
        return (
          <VirtualJoystick
            size={settings.joystickSize}
            position="bottom-left"
            sensitivity={settings.joystickSensitivity}
            hapticEnabled={settings.hapticFeedback}
            onMove={handleJoystickMove}
          />
        )

      default:
        return null
    }
  }

  return (
    <div className="game-container">
      <div className="game-wrapper">
        {/* Game Area */}
        <div
          ref={gameAreaRef}
          className="game-area"
        >
          {/* Starfield Background */}
          <div className="starfield">
            {stars.map((star, i) => (
              <div
                key={i}
                className="star"
                style={{
                  left: star.left,
                  top: star.top,
                  animationDelay: star.animationDelay,
                }}
              />
            ))}
          </div>

          {gameState === "playing" && (
            <>
              {/* Player */}
              <div
                className="player"
                style={{
                  left: player.x,
                  top: player.y,
                  width: player.width,
                  height: player.height,
                }}
              />

              {/* Bullets */}
              {bullets.map((bullet) => (
                <div
                  key={bullet.id}
                  className="bullet"
                  style={{
                    left: bullet.x,
                    top: bullet.y,
                    width: bullet.width,
                    height: bullet.height,
                  }}
                />
              ))}

              {/* Enemies */}
              {enemies.map((enemy) => (
                <div
                  key={enemy.id}
                  className={`enemy enemy--${enemy.type}`}
                  style={{
                    left: enemy.x,
                    top: enemy.y,
                    width: enemy.width,
                    height: enemy.height,
                  }}
                />
              ))}
            </>
          )}

          {/* HUD */}
          {(gameState === "playing" || gameState === "paused") && (
            <HUD
              score={score}
              lives={player.lives}
              level={level}
              isPaused={gameState === "paused"}
              isMuted={isMuted}
              onPause={pauseGame}
              onMute={handleMute}
            />
          )}

          {/* Menu Screen */}
          {gameState === "menu" && isStateLoaded && <MenuScreen highScore={highScore} onStartGame={startGame} />}

          {/* Game Over Screen */}
          {gameState === "gameOver" && (
            <GameOverScreen
              score={score}
              highScore={highScore}
              isNewHighScore={score === highScore && score > 0}
              onPlayAgain={startGame}
              onMainMenu={resetGame}
            />
          )}

          {/* Pause Overlay */}
          {gameState === "paused" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-20">
              <div className="text-center">
                <h2 className="text-4xl font-bold text-cyan-400 mb-4">PAUSED</h2>
                <p className="text-gray-300">Tap pause button to resume</p>
              </div>
            </div>
          )}

          {/* Split Screen and Gesture Controls (overlay entire game area) */}
          {isMobile && gameState === "playing" && settings.scheme === "split-screen" && (
            <SplitScreenControls
              hapticEnabled={settings.hapticFeedback}
              onMove={handleSplitScreenMove}
              onFire={shoot}
              gameWidth={config.dimensions.width}
              gameHeight={config.dimensions.height}
            />
          )}

          {isMobile && gameState === "playing" && settings.scheme === "gesture" && (
            <GestureControls
              hapticEnabled={settings.hapticFeedback}
              onMove={handleGestureMove}
              onFire={shoot}
              gameWidth={config.dimensions.width}
              gameHeight={config.dimensions.height}
            />
          )}
        </div>

        {/* Mobile Controls (positioned outside game area) */}
        {isMobile && gameState === "playing" && (settings.scheme === "joystick" || settings.scheme === "auto-fire") && (
          <div className="mobile-controls-container">
            <VirtualJoystick
              size={settings.joystickSize}
              position={settings.joystickPosition}
              sensitivity={settings.joystickSensitivity}
              hapticEnabled={settings.hapticFeedback}
              onMove={handleJoystickMove}
            />
            {!settings.autoFire && (
              <FireButton
                size={settings.fireButtonSize}
                position={settings.fireButtonPosition}
                hapticEnabled={settings.hapticFeedback}
                autoFire={settings.autoFire}
                fireRate={settings.fireRate}
                onFire={shoot}
              />
            )}
          </div>
        )}
      </div>
    </div>
  )
}
