import type { Particle } from '../types'

interface Props {
  particles: Particle[]
  onCollect: (id: number) => void
}

export default function ParticleField({ particles, onCollect }: Props) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute text-3xl pointer-events-auto cursor-crosshair select-none"
          style={{
            left: '50%',
            top: '50%',
            transform: `translate(${p.x}px, ${p.y}px) scale(${p.scale})`,
            opacity: p.opacity,
            transition: 'opacity 0.1s',
            filter: p.emoji === '💰' ? 'drop-shadow(0 0 8px rgba(255,215,0,0.8))' : 'drop-shadow(0 0 5px rgba(0,255,0,0.6))',
          }}
          onMouseEnter={() => onCollect(p.id)}
          onTouchStart={(e) => {
            e.stopPropagation()
            onCollect(p.id)
          }}
        >
          {p.emoji}
        </div>
      ))}
    </div>
  )
}
