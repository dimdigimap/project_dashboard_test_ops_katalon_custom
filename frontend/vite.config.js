import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'



// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // default port dev server
    open: true, // otomatis buka browser
     alias: {
      '@': path.resolve(__dirname, './src'),
    },
    proxy: {
      // Forward API call dari frontend ke backend Express
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
