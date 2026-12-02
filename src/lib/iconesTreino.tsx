import { Activity, BicepsFlexed, Dumbbell, Footprints, HeartPulse, PersonStanding, Shirt, Zap, type LucideIcon } from 'lucide-react'
import type { IconeTreino } from '../types'

/** Conjunto fixo de ícones que o usuário pode escolher para um treino. */
export const ICONES_TREINO: Array<{ id: IconeTreino; label: string; Icon: LucideIcon }> = [
  { id: 'dumbbell', label: 'Halter', Icon: Dumbbell },
  { id: 'biceps', label: 'Bíceps', Icon: BicepsFlexed },
  { id: 'shirt', label: 'Peito', Icon: Shirt },
  { id: 'footprints', label: 'Perna', Icon: Footprints },
  { id: 'person', label: 'Corpo todo', Icon: PersonStanding },
  { id: 'activity', label: 'Corrida', Icon: Activity },
  { id: 'zap', label: 'Força', Icon: Zap },
  { id: 'heart', label: 'Cardio', Icon: HeartPulse },
]

const DESENHOS: Record<IconeTreino, (size: number) => React.ReactElement> = {
  dumbbell: (size) => <Dumbbell size={size} aria-hidden />,
  biceps: (size) => <BicepsFlexed size={size} aria-hidden />,
  shirt: (size) => <Shirt size={size} aria-hidden />,
  footprints: (size) => <Footprints size={size} aria-hidden />,
  person: (size) => <PersonStanding size={size} aria-hidden />,
  activity: (size) => <Activity size={size} aria-hidden />,
  zap: (size) => <Zap size={size} aria-hidden />,
  heart: (size) => <HeartPulse size={size} aria-hidden />,
}

/** Desenha o ícone do treino (halter quando não houver). */
export const desenharIconeTreino = (id: IconeTreino | undefined, size: number) => DESENHOS[id ?? 'dumbbell'](size)
