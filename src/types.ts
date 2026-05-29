export interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  emoji: string
  opacity: number
  collected: boolean
  scale: number
}

export interface FloatingText {
  id: number
  x: number
  y: number
  text: string
  opacity: number
  vy: number
  color: string
}

export interface Enemy {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  emoji: string
  opacity: number
  size: number
}
