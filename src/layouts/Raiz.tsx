import { useEffect, useSyncExternalStore } from 'react'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useTreinoStore } from '../store/useTreinoStore'
import type { Tema } from '../types'

const consultaClaro = () => window.matchMedia('(prefers-color-scheme: light)')

/** true depois que os dados terminaram de ser lidos do IndexedDB. */
function useHidratado() {
  return useSyncExternalStore(
    (avisar) => useTreinoStore.persist.onFinishHydration(avisar),
    () => useTreinoStore.persist.hasHydrated(),
  )
}

/** Aplica o tema no <html> (data-theme) e acompanha o aparelho quando o tema é "seguir o sistema". */
function useAplicarTema(tema: Tema, pronto: boolean) {
  useEffect(() => {
    // Antes de carregar os dados vale o tema aplicado pelo index.html (o da store ainda é o padrão).
    if (!pronto) return
    const aplicar = () => {
      const efetivo = tema === 'system' ? (consultaClaro().matches ? 'light' : 'dark') : tema
      document.documentElement.setAttribute('data-theme', efetivo)
      // App nativo: ícones da barra de status claros no tema escuro e escuros no claro.
      if (Capacitor.isNativePlatform())
        void SystemBars.setStyle({ style: efetivo === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
      // Cor da barra do navegador no celular acompanha o fundo do tema.
      const fundo = getComputedStyle(document.documentElement).getPropertyValue('--surface-000').trim()
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fundo || (efetivo === 'light' ? '#f7f4f0' : '#0b0b0c'))
    }
    aplicar()
    if (tema !== 'system') return
    const mq = consultaClaro()
    mq.addEventListener('change', aplicar)
    return () => mq.removeEventListener('change', aplicar)
  }, [tema, pronto])
}

/** Tela de carregamento: o nome do app e uma barra que corre, enquanto os dados do aparelho são lidos. */
function Carregando() {
  return (
    <div className="app-bg bb-loading" role="status" aria-label="Carregando">
      <p className="bb-loading-brand" aria-hidden>
        Buddy
        <br />
        Buddy Gym
      </p>
      <span className="bb-loading-bar" aria-hidden>
        <i />
      </span>
    </div>
  )
}

/**
 * Raiz de todas as rotas: aplica o tema e, enquanto não há perfil (primeiro acesso ou Onboarding refeito),
 * leva qualquer endereço para o Onboarding, em tela cheia e sem o menu.
 */
export function Raiz() {
  const tema = useTreinoStore((s) => s.tema)
  const temPerfil = useTreinoStore((s) => !!s.perfil)
  const { pathname } = useLocation()
  const hidratado = useHidratado()
  useAplicarTema(tema, hidratado)
  // Enquanto o IndexedDB carrega, ainda não dá para saber se é o primeiro acesso (Onboarding) ou não.
  if (!hidratado) return <Carregando />
  if (!temPerfil && pathname !== '/onboarding') return <Navigate to="/onboarding" replace />
  return <Outlet />
}
