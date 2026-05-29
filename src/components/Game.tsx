import { useState, useEffect, useRef, useCallback } from 'react'
import Character from './Character'
import HUD from './HUD'
import ParticleField from './ParticleField'
import FloatingTexts from './FloatingTexts'
import ResultModal from './ResultModal'
import useAudio from '../hooks/useAudio'
import useGameTimer from '../hooks/useGameTimer'
import { getTitle } from '../utils/getTitle'
import type { Particle, FloatingText, Enemy } from '../types'

const CLICK_REWARD = 10_000_000
const BONUS_REWARD = 5_000_000
const INITIAL_DEBT = 100_000_000
const GAME_DURATION = 60

// Bounds (%)
const MIN_X = 12, MAX_X = 88
const MIN_Y = 22, MAX_Y = 82

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val))
}

export default function Game() {
  const [balance, setBalance] = useState(-INITIAL_DEBT)
  const [combo, setCombo] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [isGameOver, setIsGameOver] = useState(false)
  const [particles, setParticles] = useState<Particle[]>([])
  const [floatings, setFloatings] = useState<FloatingText[]>([])
  const [enemies, setEnemies] = useState<Enemy[]>([])
  const [shake, setShake] = useState(false)
  const [neon, setNeon] = useState(false)
  const [stunned, setStunned] = useState(false)
  const [charSize, setCharSize] = useState(150)
  const [charPos, setCharPos] = useState({ x: 50, y: 50 })
  const [interestRate, setInterestRate] = useState(0.0)

  const { timeLeft, resetTimer } = useGameTimer(isPlaying)
  const { playMainTheme, stopMainTheme, playCoinSound, playVoice, playSiren } = useAudio()
  const particleIdRef = useRef(0)
  const floatingIdRef = useRef(0)
  const enemyIdRef = useRef(0)
  const comboTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const charVelRef = useRef({ vx: 1.2, vy: 0.8 })

  // Difficulty factor (1.0 ~ 4.0)
  const difficulty = 1 + (GAME_DURATION - timeLeft) / 20

  // Detect game end
  useEffect(() => {
    if (isPlaying && timeLeft <= 0) {
      setIsPlaying(false)
      setIsFinished(true)
      stopMainTheme()
      if (balance < 0) {
        setIsGameOver(true)
      }
    }
  }, [isPlaying, timeLeft, balance, stopMainTheme])

  // Character wandering (mosquito-fast dodging)
  useEffect(() => {
    if (!isPlaying || stunned) return
    let raf: number
    let lastTime = performance.now()
    let twitchTimer = 0

    const loop = (now: number) => {
      const dt = (now - lastTime) / 16
      lastTime = now
      const c = charVelRef.current

      // Erratic twitch
      twitchTimer += dt
      const twitchInterval = Math.max(6, 20 - difficulty * 2)
      if (twitchTimer > twitchInterval) {
        twitchTimer = 0
        const angle = Math.random() * Math.PI * 2
        const speed = (1.5 + Math.random() * 2.5) * difficulty
        c.vx = Math.cos(angle) * speed
        c.vy = Math.sin(angle) * speed
      }

      setCharPos((prev) => {
        let nx = prev.x + c.vx * dt
        let ny = prev.y + c.vy * dt
        if (nx < MIN_X) { nx = MIN_X; c.vx = Math.abs(c.vx) * 1.1; }
        if (nx > MAX_X) { nx = MAX_X; c.vx = -Math.abs(c.vx) * 1.1; }
        if (ny < MIN_Y) { ny = MIN_Y; c.vy = Math.abs(c.vy) * 1.1; }
        if (ny > MAX_Y) { ny = MAX_Y; c.vy = -Math.abs(c.vy) * 1.1; }
        return { x: nx, y: ny }
      })

      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [isPlaying, stunned, difficulty])

  // Enemy spawner
  useEffect(() => {
    if (!isPlaying || stunned) return
    const interval = setInterval(() => {
      const isPolice = Math.random() > 0.4
      const side = Math.floor(Math.random() * 4)
      let x = 0, y = 0, vx = 0, vy = 0
      const speed = (3 + Math.random() * 4) * difficulty
      switch (side) {
        case 0: x = -5; y = 20 + Math.random() * 60; vx = speed; vy = (Math.random() - 0.5) * speed; break
        case 1: x = 105; y = 20 + Math.random() * 60; vx = -speed; vy = (Math.random() - 0.5) * speed; break
        case 2: x = 20 + Math.random() * 60; y = -5; vx = (Math.random() - 0.5) * speed; vy = speed; break
        case 3: x = 20 + Math.random() * 60; y = 105; vx = (Math.random() - 0.5) * speed; vy = -speed; break
      }
      const enemy: Enemy = {
        id: ++enemyIdRef.current,
        x, y, vx, vy,
        emoji: isPolice ? '🚨' : '⚖️',
        opacity: 1,
        size: 50 + Math.random() * 20,
      }
      setEnemies((prev) => [...prev, enemy])
    }, Math.max(800, 2500 - difficulty * 300))
    return () => clearInterval(interval)
  }, [isPlaying, stunned, difficulty])

  // Physics loop: particles + floating texts + enemies
  useEffect(() => {
    let raf: number
    const gravity = 0.8
    const loop = () => {
      const now = Date.now()
      setParticles((prev) =>
        prev
          .map((p) => {
            if (p.collected) {
              return { ...p, opacity: Math.max(0, p.opacity - 0.2), scale: p.scale * 0.85 }
            }
            return {
              ...p,
              x: p.x + p.vx,
              y: p.y + p.vy,
              vy: p.vy + gravity,
              opacity: Math.max(0, 1 - (now - p.id) / 800), // 0.8s hardcore
              scale: p.scale * 0.99,
            }
          })
          .filter((p) => p.opacity > 0)
      )
      setFloatings((prev) =>
        prev
          .map((t) => ({
            ...t,
            y: t.y + t.vy,
            opacity: Math.max(0, t.opacity - 0.025),
          }))
          .filter((t) => t.opacity > 0)
      )
      setEnemies((prev) =>
        prev
          .map((e) => ({
            ...e,
            x: e.x + e.vx,
            y: e.y + e.vy,
          }))
          .filter((e) => e.x > -15 && e.x < 115 && e.y > -15 && e.y < 115)
      )
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Interest accumulator (every 1s)
  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => {
      if (interestRate > 0) {
        setBalance((prev) => prev - Math.abs(prev) * interestRate * 0.1)
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [isPlaying, interestRate])

  const spawnFloating = useCallback((x: number, y: number, text: string, color: string) => {
    const id = ++floatingIdRef.current
    setFloatings((prev) => [
      ...prev,
      { id, x, y, text, opacity: 1, vy: -0.6, color },
    ])
  }, [])

  const resetComboTimer = useCallback(() => {
    if (comboTimerRef.current) clearTimeout(comboTimerRef.current)
    comboTimerRef.current = setTimeout(() => {
      setCombo(0)
      setInterestRate((prev) => Math.min(prev + 0.03, 0.5))
      spawnFloating(50, 30, '콤보 끊김! 이자 UP!', '#FF0000')
    }, 1200)
  }, [spawnFloating])

  const startGame = useCallback(() => {
    setBalance(-INITIAL_DEBT)
    setCombo(0)
    setIsPlaying(true)
    setIsFinished(false)
    setIsGameOver(false)
    setParticles([])
    setFloatings([])
    setEnemies([])
    setStunned(false)
    setCharPos({ x: 50, y: 50 })
    setCharSize(150)
    setInterestRate(0.05)
    charVelRef.current = { vx: 1.2, vy: 0.8 }
    resetTimer()
    playMainTheme()
  }, [resetTimer, playMainTheme])

  const handleCharacterClick = useCallback(() => {
    if (stunned) {
      spawnFloating(50, 50, '구속 중! 터치 불가!', '#FF0000')
      return
    }
    if (!isPlaying) {
      if (!isFinished) startGame()
      return
    }
    if (timeLeft <= 0) return

    const newCombo = combo + 1
    setCombo(newCombo)
    setBalance((prev) => prev + CLICK_REWARD)
    resetComboTimer()

    // Visual effects
    setShake(true)
    setNeon(true)
    setTimeout(() => setShake(false), 180)
    setTimeout(() => setNeon(false), 300)

    // Character ESCAPE: teleport + boost
    const angle = Math.random() * Math.PI * 2
    const escapeSpeed = 4 * difficulty
    charVelRef.current = {
      vx: Math.cos(angle) * escapeSpeed,
      vy: Math.sin(angle) * escapeSpeed,
    }
    setCharPos((prev) => ({
      x: clamp(prev.x + (Math.random() - 0.5) * 30, MIN_X, MAX_X),
      y: clamp(prev.y + (Math.random() - 0.5) * 30, MIN_Y, MAX_Y),
    }))
    setCharSize(Math.max(55, 150 - (GAME_DURATION - timeLeft) * 2.0))

    // Sound: Web Audio API synthesized coin sound + voice
    const pitchRate = 1 + Math.floor(newCombo / 10) * 0.15
    playCoinSound(Math.min(pitchRate, 3.0))
    if (newCombo % 10 === 0) {
      playVoice(Math.min(pitchRate, 2.5))
    }

    // Floating text
    spawnFloating(50, 45, `+₩10,000,000`, '#FFD700')
    if (newCombo % 10 === 0) {
      spawnFloating(50, 30, `COMBO x${newCombo}!`, '#FF3333')
    }

    // Hardcore particles (fast, 0.8s life)
    const count = 8 + Math.floor(Math.random() * 5)
    const newParticles: Particle[] = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = 10 + Math.random() * 18
      return {
        id: ++particleIdRef.current,
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 12,
        emoji: Math.random() > 0.5 ? '💰' : '💸',
        opacity: 1,
        collected: false,
        scale: 1 + Math.random() * 0.6,
      }
    })
    setParticles((prev) => [...prev, ...newParticles])
  }, [stunned, isPlaying, isFinished, timeLeft, combo, playCoinSound, playVoice, startGame, difficulty, resetComboTimer, spawnFloating])

  const handleEnemyClick = useCallback((enemyId: number) => {
    if (stunned || !isPlaying) return
    setEnemies((prev) => prev.filter((e) => e.id !== enemyId))

    // Penalty: 50% money loss + 3s stun + SIREN
    setBalance((prev) => prev * 0.5)
    setStunned(true)
    setCombo(0)
    setInterestRate((prev) => Math.min(prev + 0.08, 0.8))

    playSiren()

    spawnFloating(50, 40, '영장 발부! 돈 50% 압수!', '#FF0000')
    spawnFloating(50, 55, '3초 구속!', '#FF0000')

    setTimeout(() => {
      setStunned(false)
      spawnFloating(50, 50, '석방!', '#00FF88')
    }, 3000)
  }, [stunned, isPlaying, playSiren, spawnFloating])

  const collectParticle = useCallback((id: number) => {
    if (stunned) return
    setParticles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, collected: true } : p))
    )
    setBalance((prev) => prev + BONUS_REWARD)
    const p = particles.find((x) => x.id === id)
    if (p) {
      spawnFloating(50 + p.x / 10, 50 + p.y / 10, '+₩5,000,000', '#00FF88')
    }
  }, [stunned, particles, spawnFloating])

  const titleData = getTitle(balance)

  return (
    <div className={`w-full h-full flex flex-col items-center justify-center relative ${neon ? 'animate-neon' : ''} ${stunned ? 'border-8 border-red-600 animate-pulse' : ''}`}>
      {neon && <div className="absolute inset-0 pointer-events-none z-0 animate-neon" />}

      <HUD
        balance={balance}
        combo={combo}
        timeLeft={timeLeft}
        isPlaying={isPlaying}
        interestRate={interestRate}
        stunned={stunned}
      />

      <div className="flex-1 relative w-full overflow-hidden">
        {/* Character */}
        <Character
          onClick={handleCharacterClick}
          shaking={shake}
          x={charPos.x}
          y={charPos.y}
          size={charSize}
          stunned={stunned}
        />

        {/* Enemies */}
        {enemies.map((e) => (
          <div
            key={e.id}
            className="absolute cursor-not-allowed select-none z-20"
            style={{
              left: `${e.x}%`,
              top: `${e.y}%`,
              fontSize: `${e.size}px`,
              transform: 'translate(-50%, -50%)',
              opacity: e.opacity,
              filter: 'drop-shadow(0 0 10px rgba(255,0,0,0.8))',
            }}
            onClick={(ev) => {
              ev.stopPropagation()
              handleEnemyClick(e.id)
            }}
            onTouchStart={(ev) => {
              ev.stopPropagation()
              handleEnemyClick(e.id)
            }}
          >
            {e.emoji}
          </div>
        ))}

        <ParticleField particles={particles} onCollect={collectParticle} />
        <FloatingTexts texts={floatings} />
      </div>

      {/* Stun overlay */}
      {stunned && (
        <div className="absolute inset-0 pointer-events-none z-40 flex items-center justify-center">
          <div className="text-red-500 text-6xl font-black font-galmuri animate-pulse drop-shadow-[0_0_30px_rgba(255,0,0,0.9)]">
            구속!
          </div>
        </div>
      )}

      {!isPlaying && !isFinished && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-50 gap-4">
          <h1 className="text-yellow-400 text-5xl md:text-7xl font-black font-galmuri drop-shadow-[0_0_20px_rgba(255,215,0,0.8)] animate-pulse">
            돈내놔!
          </h1>
          <div className="text-red-400 text-xl font-galmuri">
            사채 빚: ₩{INITIAL_DEBT.toLocaleString('ko-KR')}
          </div>
          <p className="text-gray-400 text-base font-pretendard max-w-md text-center px-4">
            🤑 부자를 클릭해 돈을 갈취하세요!<br/>
            🚨 경찰/⚖️ 법무팀은 절대 클릭하지 마세요!<br/>
            💸 튀어나오는 돈을 낚아채세요!
          </p>
          <button
            onClick={startGame}
            className="px-8 py-4 text-3xl font-black bg-yellow-500 text-black rounded-lg animate-pop hover:bg-yellow-400 transition-colors border-4 border-yellow-300 font-galmuri hover:scale-105 active:scale-95"
          >
            갈취 시작!
          </button>
        </div>
      )}

      {isFinished && (
        <ResultModal
          balance={balance}
          title={titleData.title}
          comment={titleData.comment}
          onRestart={startGame}
          isGameOver={isGameOver}
        />
      )}
    </div>
  )
}
