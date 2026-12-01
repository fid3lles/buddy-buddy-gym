import { Dumbbell } from 'lucide-react'
import { EmBreve } from './EmBreve'

export default function MeuTreino() {
  return (
    <EmBreve
      title="Meu treino"
      icon={Dumbbell}
      text="Aqui você vai montar seus treinos, adicionar exercícios e definir a ordem da rotação."
    />
  )
}
