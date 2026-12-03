import { useEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { BottomNav } from '../components/ui'
import { hojeISO } from '../lib/datas'
import { useEdicaoLista } from '../store/useEdicaoLista'
import { useTreinoStore } from '../store/useTreinoStore'

/** Estrutura comum a todas as telas: conteúdo rolável + menu inferior sempre visível. */
export function AppLayout() {
  const normalizar = useTreinoStore((s) => s.normalizar)
  // Fecha sessões de dias anteriores que ficaram abertas (viram Parcial/Completo ou são descartadas se vazias).
  useEffect(() => normalizar(hojeISO()), [normalizar])

  // O modo de edição de Meus treinos só sobrevive à ida para a criação de um treino; em outra seção, ele fecha.
  const { pathname } = useLocation()
  const fecharEdicao = useEdicaoLista((s) => s.fechar)
  useEffect(() => {
    if (pathname !== '/meus-treinos') fecharEdicao()
  }, [pathname, fecharEdicao])

  return (
    <div className="app-bg">
      <main className="mx-auto w-full max-w-[430px] px-4 pt-[calc(24px+env(safe-area-inset-top))] pb-[calc(120px+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
        <div className="pointer-events-auto mx-auto w-full max-w-[430px] px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
          <BottomNav />
        </div>
      </div>
      <ScrollRestoration />
    </div>
  )
}
