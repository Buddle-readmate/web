import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// 앱 배경색 (index.css surface-page = brown-50)
const PAGE_BACKGROUND = '#fefef7'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // 홈 화면에 추가하면 앱처럼 열리게 (아이콘: 피그마 BX > 로고 앱 아이콘 1058:13505)
    VitePWA({
      // 새 버전 배포되면 다음 접속 때 자동으로 바뀜
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon-180x180.png'],
      manifest: {
        name: '버들',
        short_name: '버들',
        lang: 'ko',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: PAGE_BACKGROUND,
        theme_color: PAGE_BACKGROUND,
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  // 소셜 로그인 콜백 주소가 http://localhost:3000 으로 등록돼 있어서 포트 고정 (사용 중이면 다른 포트로 넘어가지 않고 에러)
  server: { port: 3000, strictPort: true },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
