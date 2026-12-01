import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

type Props = { open: boolean; title: string; description?: string; onClose: () => void; children: ReactNode }

/** Folha inferior (bottom sheet) modal. */
export function Sheet({ open, title, description, onClose, children }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="bb-sheet-backdrop" onClick={onClose}>
      <div
        ref={ref}
        className="bb-sheet bb-glass"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-title-lg">{title}</h2>
            {description && <p className="text-body-sm mt-1 text-ink-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid size-11 flex-none place-items-center rounded-full bg-surface-200 text-ink-muted"
            aria-label="Fechar"
          >
            <X size={20} aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
