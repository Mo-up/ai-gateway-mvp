import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:8080',
      '/api-keys': 'http://localhost:8080',
      '/v1': 'http://localhost:8080',
      '/admin': 'http://localhost:8080',
      '/user': 'http://localhost:8080',
      '/models': 'http://localhost:8080',
    },
  },
})
