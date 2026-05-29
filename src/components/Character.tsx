interface Props {
  onClick: (e?: React.MouseEvent | React.TouchEvent) => void
  shaking: boolean
  x: number
  y: number
  size: number
  stunned: boolean
}

export default function Character({ onClick, shaking, x, y, size, stunned }: Props) {
  return (
    <div
      onClick={(e) => onClick(e)}
      onTouchStart={(e) => {
        e.preventDefault()
        onClick(e)
      }}
      className={`absolute cursor-pointer select-none transition-all duration-75 z-10 ${shaking ? 'animate-shake' : ''} ${stunned ? 'opacity-40 grayscale' : 'hover:scale-110 active:scale-95'}`}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        fontSize: `${size}px`,
        lineHeight: 1,
        transform: 'translate(-50%, -50%)',
        touchAction: 'manipulation',
        filter: stunned ? 'grayscale(100%) brightness(0.5)' : 'drop-shadow(0 0 20px rgba(255,215,0,0.6)) drop-shadow(0 0 40px rgba(255,215,0,0.3))',
        textShadow: '0 0 30px rgba(255,215,0,0.8)',
        pointerEvents: stunned ? 'none' : 'auto',
      }}
    >
      🤑
    </div>
  )
}
