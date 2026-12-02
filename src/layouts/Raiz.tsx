import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useTreinoStore } from '../store/useTreinoStore'
import type { Tema } from '../types'

const consultaClaro = () => window.matchMedia('(prefers-color-scheme: light)')

/** Aplica o tema no <html> (data-theme) e acompanha o aparelho quando o tema é "seguir o sistema". */
function useAplicarTema(tema: Tema) {
  useEffect(() => {
    const aplicar = () => {
      const efetivo = tema === 'system' ? (consultaClaro().matches ? 'light' : 'dark') : tema
      document.documentElement.setAttribute('data-theme', efetivo)
      // Cor da barra do navegador no celular acompanha o fundo do tema.
      const fundo = getComputedStyle(document.documentElement).getPropertyValue('--surface-000').trim()
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fundo || (efetivo === 'light' ? '#f7f4f0' : '#0b0b0c'))
    }
    aplicar()
    if (tema !== 'system') return
    const mq = consultaClaro()
    mq.addEventListener('change', aplicar)
    return () => mq.removeEventListener('change', aplicar)
  }, [tema])
}

/**
 * Raiz de todas as rotas: aplica o tema e, enquanto não há perfil (primeiro acesso ou Onboarding refeito),
 * leva qualquer endereço para o Onboarding, em tela cheia e sem o menu.
 */
export function Raiz() {
  const tema = useTreinoStore((s) => s.tema)
  const temPerfil = useTreinoStore((s) => !!s.perfil)
  const { pathname } = useLocation()
  useAplicarTema(tema)
  if (!temPerfil && pathname !== '/onboarding') return <Navigate to="/onboarding" replace />
  return <Outlet />
}
