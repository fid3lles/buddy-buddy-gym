import { Trash2, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './Button'
import { Portal } from './Portal'
import { useModal } from './useModal'

type Props = {
  open: boolean
  title: string
  text?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  icon?: LucideIcon
  onConfirm: () => void
  onCancel: () => void
}

/** Confirmação de ação destrutiva (ex.: excluir treino), com a consequência explicada. */
export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  icon: Icon = Trash2,
  onConfirm,
  onCancel,
}: Props) {
  const ref = useModal<HTMLDivElement>(open, onCancel)
  if (!open) return null
  return (
    <Portal>
      <div className="bb-overlay bb-overlay-center" onClick={onCancel}>
        <div
          ref={ref}
          className="bb-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="bb-cdlg-t"
          aria-describedby={text ? 'bb-cdlg-d' : undefined}
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
        >
          <span className="bb-dialog-ico is-danger">
            <Icon size={26} strokeWidth={2.25} aria-hidden />
          </span>
          <h2 id="bb-cdlg-t">{title}</h2>
          {text && <p id="bb-cdlg-d">{text}</p>}
          <div className="bb-dialog-actions">
            <Button block variant="danger" icon={Icon} onClick={onConfirm}>
              {confirmLabel}
            </Button>
            <Button block variant="ghost" onClick={onCancel}>
              {cancelLabel}
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  )
}
