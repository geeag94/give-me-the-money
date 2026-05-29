import { formatMoney } from '../utils/formatMoney'

interface Props {
  balance: number
  title: string
  comment: string
  onRestart: () => void
  isGameOver: boolean
}

export default function ResultModal({ balance, title, comment, onRestart, isGameOver }: Props) {
  if (isGameOver) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black/95 z-50 p-4">
        <div className="border-4 border-red-600 bg-black p-8 rounded-lg max-w-md w-full text-center animate-pop">
          <div className="text-6xl mb-4">🪦</div>
          <h2 className="text-red-500 text-4xl font-black mb-2 font-galmuri">
            신체포기각서
          </h2>
          <div className="text-red-400 text-xl mb-4 font-pretendard">
            총 빚: {formatMoney(balance)}
          </div>
          <div className="text-gray-500 text-lg mb-2 font-galmuri">
            "형... 갚기 싫은데..."
          </div>
          <div className="text-gray-600 text-sm mb-8 font-pretendard">
            60초 안에 플러스로 만들지 못했습니다.<br/>
            사채업자가 당신을 찾아갑니다.
          </div>
          <button
            onClick={onRestart}
            className="w-full py-3 text-xl font-black bg-red-600 text-white rounded hover:bg-red-500 transition-colors font-galmuri"
          >
            도망가기 (재시작)
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-50 p-4">
      <div className="border-4 border-yellow-500 bg-black p-8 rounded-lg max-w-md w-full text-center animate-pop">
        <h2 className="text-yellow-400 text-3xl mb-2 font-galmuri">
          이번 달 월세 완납!
        </h2>
        <div className="text-white text-2xl mb-4 font-pretendard">
          총 수입: {formatMoney(balance)}
        </div>
        <div className="text-yellow-300 text-4xl font-black mb-4 font-galmuri">
          {title}
        </div>
        <div className="text-gray-400 text-lg mb-8 font-pretendard">
          {comment}
        </div>
        <button
          onClick={onRestart}
          className="w-full py-3 text-xl font-black bg-yellow-500 text-black rounded hover:bg-yellow-400 transition-colors font-galmuri"
        >
          다시 갈취하기
        </button>
      </div>
    </div>
  )
}
