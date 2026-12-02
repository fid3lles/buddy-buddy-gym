import { Navigate, createBrowserRouter } from 'react-router'
import { AppLayout } from './layouts/AppLayout'
import Configuracoes from './pages/Configuracoes'
import Evolucao from './pages/Evolucao'
import MeusTreinos from './pages/MeusTreinos'
import NovoTreino from './pages/NovoTreino'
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
        { path: 'meus-treinos', element: <MeusTreinos /> },
        // Endereço antigo da seção (antes de virar "Meus treinos").
        { path: 'meu-treino', element: <Navigate to="/meus-treinos" replace /> },
        { path: 'treinar', element: <Treinar /> },
        { path: 'evolucao', element: <Evolucao /> },
        { path: 'configuracoes', element: <Configuracoes /> },
        { path: '*', element: <PainelDiario /> },
      ],
    },
    // Criação e edição de treino: tela cheia, sem o menu inferior.
    { path: 'meus-treinos/novo', element: <NovoTreino /> },
    { path: 'meus-treinos/:treinoId', element: <NovoTreino /> },
  ],
  { basename },
)
