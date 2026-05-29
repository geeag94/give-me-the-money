import type { FloatingText } from '../types'

interface Props {
  texts: FloatingText[]
}

export default function FloatingTexts({ texts }: Props) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-30">
      {texts.map((t) => (
        <div
          key={t.id}
          className="absolute text-xl font-black whitespace-nowrap"
          style={{
            left: `${t.x}%`,
            top: `${t.y}%`,
            opacity: t.opacity,
            color: t.color,
            transform: 'translate(-50%, -50%)',
            textShadow: `0 0 10px ${t.color}, 0 0 20px ${t.color}`,
            fontFamily: 'var(--font-galmuri)',
          }}
        >
          {t.text}
        </div>
      ))}
    </div>
  )
}
