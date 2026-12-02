import { Navigate, createBrowserRouter } from 'react-router'
import { AppLayout } from './layouts/AppLayout'
import { Raiz } from './layouts/Raiz'
import Aparencia from './pages/Aparencia'
import Configuracoes from './pages/Configuracoes'
import EditarPerfil from './pages/EditarPerfil'
import Evolucao from './pages/Evolucao'
import MeusTreinos from './pages/MeusTreinos'
import NovoTreino from './pages/NovoTreino'
import Onboarding from './pages/Onboarding'
import PainelDiario from './pages/PainelDiario'
import Treinar from './pages/Treinar'

/** Prefixo das rotas: '/' localmente, '/buddy-buddy-gym' no GitHub Pages (vem do `base` do Vite). */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export const router = createBrowserRouter(
  [
    {
      // Tema e Onboarding obrigatório no primeiro acesso.
      element: <Raiz />,
      children: [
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
        // Telas cheias, sem o menu inferior.
        { path: 'onboarding', element: <Onboarding /> },
        { path: 'meus-treinos/novo', element: <NovoTreino /> },
        { path: 'meus-treinos/:treinoId', element: <NovoTreino /> },
        { path: 'configuracoes/perfil', element: <EditarPerfil /> },
        { path: 'configuracoes/aparencia', element: <Aparencia /> },
      ],
    },
  ],
  { basename },
)
