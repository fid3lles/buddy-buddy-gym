import { Activity, Check, Clock, Contrast, Flame, Play, RotateCcw, SkipForward, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export type BadgeStatus = 'done' | 'pending' | 'skipped' | 'restored' | 'focus' | 'complete' | 'partial' | 'current' | 'progress'

const STATUS: Record<BadgeStatus, { label: string; icon: LucideIcon }> = {
  done: { label: 'Concluído', icon: Check },
  pending: { label: 'Pendente', icon: Clock },
  skipped: { label: 'Pulado', icon: SkipForward },
  restored: { label: 'Reposto', icon: RotateCcw },
  focus: { label: 'Foco de hoje', icon: Flame },
  complete: { label: 'Completo', icon: Check },
  partial: { label: 'Parcial', icon: Contrast },
  current: { label: 'Agora', icon: Play },
  /** Treino iniciado e ainda não finalizado. */
  progress: { label: 'Em andamento', icon: Activity },
}

export function StatusBadge({ status = 'pending', children }: { status?: BadgeStatus; children?: ReactNode }) {
  const { label, icon: Icon } = STATUS[status]
  return (
    <span className={`bb-badge bb-badge-${status}`}>
      <Icon size={14} strokeWidth={2.25} aria-hidden />
      {children ?? label}
    </span>
  )
}
