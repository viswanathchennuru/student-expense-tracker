import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Always load .env from the frontend directory (not the repo root)
  envDir: '.',
  envPrefix: 'VITE_',
})
