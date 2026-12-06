import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

// npm run dev          → chạy thử, tự mở trình duyệt tại http://localhost:5173
// npm run build        → tạo bản triển khai trong thư mục dist/
// npm run build:single → đóng gói thành 1 file dist/index.html (mở trực tiếp bằng trình duyệt)
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  server: { port: 5173, open: true, host: true },
  preview: { port: 4173, open: true },
  build: { chunkSizeWarningLimit: 2000 },
}))
