import { createBrowserRouter } from 'react-router'
import { AppLayout } from './layouts/AppLayout'
import Configuracoes from './pages/Configuracoes'
import Evolucao from './pages/Evolucao'
import MeuTreino from './pages/MeuTreino'
import PainelDiario from './pages/PainelDiario'
import Treinar from './pages/Treinar'

/** Prefixo das rotas: '/' localmente, '/buddy-buddy-gym' no GitHub Pages (vem do `base` do Vite). */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(
  [
    {
      element: <AppLayout />,
      children: [
        { index: true, element: <PainelDiario /> },
        { path: 'meu-treino', element: <MeuTreino /> },
        { path: 'treinar', element: <Treinar /> },
        { path: 'evolucao', element: <Evolucao /> },
        { path: 'configuracoes', element: <Configuracoes /> },
        { path: '*', element: <PainelDiario /> },
      ],
    },
  ],
  { basename },
)
