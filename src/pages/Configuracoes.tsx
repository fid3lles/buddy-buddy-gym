import { SlidersHorizontal } from 'lucide-react'
import { DevTools } from '../components/DevTools'
import { EmBreve } from './EmBreve'

export default function Configuracoes() {
  return (
    <EmBreve title="Configurações" icon={SlidersHorizontal} text="Aqui você vai ajustar o tema, seus dados e as preferências do app.">
      {import.meta.env.DEV && <DevTools />}
    </EmBreve>
  )
}
