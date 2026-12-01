import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// vite-plugin-pwa já está instalado; será configurado na fase de app instalável.
export default defineConfig({
  // No GitHub Pages o app fica em /<repositório>/; o workflow de deploy define BASE_PATH. Local: raiz.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss()],
})
