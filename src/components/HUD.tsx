import { formatMoney } from '../utils/formatMoney'

interface Props {
  balance: number
  combo: number
  timeLeft: number
  isPlaying: boolean
  interestRate: number
  stunned: boolean
}

export default function HUD({ balance, combo, timeLeft, isPlaying, interestRate, stunned }: Props) {
  return (
    <div className="w-full flex flex-col items-center pt-4 pb-2 z-20 pointer-events-none">
      <div className="flex items-center gap-3 mb-1">
        <div className="text-yellow-400 text-lg font-black font-galmuri">
          {isPlaying ? `TIME ${timeLeft}s` : '준비'}
        </div>
        {combo > 1 && (
          <div className="text-red-500 text-lg font-black animate-pulse font-galmuri">
            COMBO x{combo}
          </div>
        )}
        {stunned && (
          <div className="text-red-600 text-lg font-black animate-pulse font-galmuri">
            구속 중!
          </div>
        )}
      </div>
      <div
        className={`text-4xl md:text-6xl font-black tracking-tight drop-shadow-[0_0_15px_rgba(255,215,0,0.8)] font-pretendard ${balance < 0 ? 'text-red-400' : 'text-yellow-300'}`}
      >
        {formatMoney(balance)}
      </div>
      {interestRate > 0 && isPlaying && (
        <div className="text-red-500 text-sm font-galmuri mt-1 animate-pulse">
          이자율: {(interestRate * 100).toFixed(0)}% (콤보 끊김!)
        </div>
      )}
      <div className="mt-2 w-3/4 h-1.5 bg-gray-800 rounded overflow-hidden">
        <div
          className="h-full bg-yellow-500 transition-all duration-1000 ease-linear"
          style={{ width: `${(timeLeft / 60) * 100}%` }}
        />
      </div>
    </div>
  )
}
