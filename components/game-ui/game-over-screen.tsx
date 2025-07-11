"use client"

import { Button } from "@/components/ui/button"

interface GameOverScreenProps {
  score: number
  highScore: number
  isNewHighScore: boolean
  onPlayAgain: () => void
  onMainMenu: () => void
}

export function GameOverScreen({ score, highScore, isNewHighScore, onPlayAgain, onMainMenu }: GameOverScreenProps) {
  return (
    <div className="game-over-screen">
      <div className="game-over-screen__content">
        <h2 className="game-over-screen__title">GAME OVER</h2>

        <div className="game-over-screen__score-section">
          <div className="game-over-screen__final-score">
            <span className="game-over-screen__score-label">Final Score</span>
            <span className="game-over-screen__score-value">{score.toLocaleString()}</span>
          </div>

          {isNewHighScore && <div className="game-over-screen__new-record">🏆 NEW HIGH SCORE! 🏆</div>}

          <div className="game-over-screen__high-score">
            <span>Best: {highScore.toLocaleString()}</span>
          </div>
        </div>

        <div className="game-over-screen__actions">
          <Button onClick={onPlayAgain} className="game-over-screen__play-again-btn" size="lg">
            PLAY AGAIN
          </Button>
          <Button onClick={onMainMenu} variant="outline" className="game-over-screen__menu-btn bg-transparent">
            MAIN MENU
          </Button>
        </div>
      </div>
    </div>
  )
}
