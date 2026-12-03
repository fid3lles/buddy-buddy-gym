import type { CapacitorConfig } from '@capacitor/cli'

/**
 * App nativo (iOS e Android) com Capacitor: o mesmo build do Vite (pasta dist) dentro de um WebView.
 * Gerar e abrir: `npm run build && npx cap sync`, depois `npx cap open ios` (Xcode) ou `npx cap open android` (Android Studio).
 */
const config: CapacitorConfig = {
  // Identificador fixo depois de publicado nas lojas (bundle ID no iOS, applicationId no Android).
  appId: 'com.github.fid3lles.buddybuddygym',
  appName: 'Buddy Buddy Gym',
  webDir: 'dist',
  // Fundo do WebView antes de a página pintar (o do tema escuro).
  backgroundColor: '#0b0b0c',
  plugins: {
    SystemBars: {
      // Tela de ponta a ponta: o CSS usa env(safe-area-inset-*), que o Capacitor corrige nos WebViews Android antigos.
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
    },
    Keyboard: {
      // O WebView encolhe quando o teclado abre, e os rodapés fixos (Continuar, Salvar) sobem junto.
      resize: 'native',
      resizeOnFullScreen: true,
    },
  },
}

export default config
