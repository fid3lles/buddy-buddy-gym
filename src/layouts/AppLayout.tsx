import { useEffect } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { BottomNav } from '../components/ui'
import { hojeISO } from '../lib/datas'
import { useTreinoStore } from '../store/useTreinoStore'

/** Estrutura comum a todas as telas: conteúdo rolável + menu inferior sempre visível. */
export function AppLayout() {
  const normalizar = useTreinoStore((s) => s.normalizar)
  // Fecha sessões de dias anteriores que ficaram abertas (viram Parcial/Completo ou são descartadas se vazias).
  useEffect(() => normalizar(hojeISO()), [normalizar])

  return (
    <div className="app-bg">
      <main className="mx-auto w-full max-w-[430px] px-4 pt-6 pb-[calc(120px+env(safe-area-inset-bottom))]">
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
