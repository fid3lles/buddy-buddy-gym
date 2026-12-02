import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Portal } from './Portal'
import { useModal } from './useModal'

type Props = { open: boolean; eyebrow?: string; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }

/** Folha inferior (bottom sheet) modal, no padrão do design system. */
export function Sheet({ open, eyebrow, title, onClose, children, footer }: Props) {
  const ref = useModal<HTMLDivElement>(open, onClose)
  if (!open) return null
  return (
    <Portal>
      <div className="bb-overlay" onClick={onClose}>
        <div
          ref={ref}
          className="bb-sheet"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
        >
          <span className="bb-sheet-handle" aria-hidden />
          <div className="bb-sheet-head">
            <div>
              {eyebrow && <p className="bb-sheet-eyebrow">{eyebrow}</p>}
              <h2>{title}</h2>
            </div>
            <button type="button" className="bb-icon-btn" aria-label="Fechar" onClick={onClose}>
              <X size={20} aria-hidden />
            </button>
          </div>
          {children}
          {footer && <div className="bb-sheet-foot">{footer}</div>}
        </div>
      </div>
    </Portal>
  )
}
