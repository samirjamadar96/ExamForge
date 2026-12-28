import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'pathe'

// Use import.meta.dirname for Vite's native config loader compatibility
const __dirname = import.meta.dirname

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    alias: {
      '~': resolve(__dirname, './src')
    }
  }
})