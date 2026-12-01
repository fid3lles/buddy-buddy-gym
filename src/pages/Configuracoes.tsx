import { SlidersHorizontal } from 'lucide-react'
import { DevTools } from '../components/DevTools'
import { EmBreve } from './EmBreve'

/** Ferramentas de teste: em `npm run dev` e na versão de testes publicada (VITE_DEV_TOOLS=true no build). */
const devToolsAtivo = import.meta.env.DEV || import.meta.env.VITE_DEV_TOOLS === 'true'

export default function Configuracoes() {
  return (
    <EmBreve title="Configurações" icon={SlidersHorizontal} text="Aqui você vai ajustar o tema, seus dados e as preferências do app.">
      {devToolsAtivo && <DevTools />}
    </EmBreve>
  )
}
