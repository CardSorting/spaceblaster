import { designTokens } from "./design-tokens"

export interface GameConfig {
  dimensions: {
    width: number
    height: number
  }
  player: {
    speed: number
    size: { width: number; height: number }
    startPosition: { x: number; y: number }
  }
  enemies: {
    spawnRate: number
    types: {
      basic: { speed: number; points: number; size: { width: number; height: number } }
      fast: { speed: number; points: number; size: { width: number; height: number } }
      tank: { speed: number; points: number; size: { width: number; height: number } }
    }
  }
  bullets: {
    speed: number
    size: { width: number; height: number }
  }
}

export const getGameConfig = (): GameConfig => {
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768
  const isTablet = typeof window !== "undefined" && window.innerWidth >= 768 && window.innerWidth < 1024

  const dimensions = isMobile
    ? designTokens.game.mobile
    : isTablet
      ? designTokens.game.tablet
      : designTokens.game.desktop

  return {
    dimensions,
    player: {
      speed: isMobile ? 4 : 6,
      size: { width: isMobile ? 40 : 50, height: isMobile ? 32 : 40 },
      startPosition: {
        x: dimensions.width / 2 - (isMobile ? 20 : 25),
        y: dimensions.height - (isMobile ? 80 : 100),
      },
    },
    enemies: {
      spawnRate: isMobile ? 2000 : 1500,
      types: {
        basic: {
          speed: isMobile ? 1.5 : 2,
          points: 10,
          size: { width: isMobile ? 32 : 40, height: isMobile ? 24 : 30 },
        },
        fast: {
          speed: isMobile ? 3 : 4,
          points: 20,
          size: { width: isMobile ? 24 : 30, height: isMobile ? 20 : 25 },
        },
        tank: {
          speed: isMobile ? 0.8 : 1,
          points: 30,
          size: { width: isMobile ? 40 : 50, height: isMobile ? 32 : 40 },
        },
      },
    },
    bullets: {
      speed: isMobile ? 6 : 8,
      size: { width: 4, height: isMobile ? 8 : 10 },
    },
  }
}
