import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // 소셜 로그인 콜백 주소가 http://localhost:3000 으로 등록돼 있어서 포트 고정 (사용 중이면 다른 포트로 넘어가지 않고 에러)
  server: { port: 3000, strictPort: true },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
