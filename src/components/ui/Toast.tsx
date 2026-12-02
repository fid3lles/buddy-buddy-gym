import { Check, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cx } from './cx'
import { Portal } from './Portal'

type Props = {
  open: boolean
  children: ReactNode
  icon?: LucideIcon
  actionLabel?: string
  actionIcon?: LucideIcon
  onAction?: () => void
  /** "bb-toast-dock": encaixado à esquerda do botão principal de Meus treinos. */
  className?: string
}

/** Aviso curto acima do menu (ex.: "Alterações salvas" com Desfazer). */
export function Toast({ open, children, icon: Icon = Check, actionLabel, actionIcon: ActionIcon, onAction, className }: Props) {
  if (!open) return null
  return (
    <Portal>
      <div className={cx('bb-toast', className)} role="status" aria-live="polite">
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
