import { Outlet, ScrollRestoration } from 'react-router'
import { BottomNav } from '../components/ui'

/** Estrutura comum a todas as telas: conteúdo rolável + menu inferior sempre visível. */
export function AppLayout() {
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
