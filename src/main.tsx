import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App'

// Register Service Worker for PWA
registerSW({
  immediate: true,
  onNeedRefresh() {
    console.log('새로운 버전이 있습니다. 새로고침하세요.')
  },
  onOfflineReady() {
    console.log('오프라인 모드 준비 완료!')
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
