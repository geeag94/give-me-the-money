import { useState, useEffect, useCallback } from 'react'

const GAME_DURATION = 60

export default function useGameTimer(isPlaying: boolean) {
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)

  const resetTimer = useCallback(() => {
    setTimeLeft(GAME_DURATION)
  }, [])

  useEffect(() => {
    if (!isPlaying || timeLeft <= 0) return
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [isPlaying, timeLeft])

  return { timeLeft, resetTimer }
}
