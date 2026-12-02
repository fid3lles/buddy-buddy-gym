import { Check, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Portal } from './Portal'

type Props = {
  open: boolean
  children: ReactNode
  icon?: LucideIcon
  actionLabel?: string
  actionIcon?: LucideIcon
  onAction?: () => void
}

/** Aviso curto acima do menu (ex.: "Treino B excluído" com Desfazer). */
export function Toast({ open, children, icon: Icon = Check, actionLabel, actionIcon: ActionIcon, onAction }: Props) {
  if (!open) return null
  return (
    <Portal>
      <div className="bb-toast" role="status" aria-live="polite">
        <span className="bb-toast-ico">
          <Icon size={16} strokeWidth={2.5} aria-hidden />
        </span>
        <span className="bb-toast-text">{children}</span>
        {actionLabel && (
          <button type="button" className="bb-toast-action" onClick={onAction}>
            {ActionIcon && <ActionIcon size={16} aria-hidden />}
            {actionLabel}
          </button>
        )}
      </div>
    </Portal>
  )
}
