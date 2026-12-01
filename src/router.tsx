import { createBrowserRouter } from 'react-router'
import { AppLayout } from './layouts/AppLayout'
import Configuracoes from './pages/Configuracoes'
import Evolucao from './pages/Evolucao'
import MeuTreino from './pages/MeuTreino'
import PainelDiario from './pages/PainelDiario'
import Treinar from './pages/Treinar'

export const router = createBrowserRouter([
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
])
