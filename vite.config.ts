import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// vite-plugin-pwa já está instalado; será configurado na fase de app instalável.
export default defineConfig({
  plugins: [react(), tailwindcss()],
})
