import { useEffect, useRef } from 'react'

/** Comportamento comum dos popups: foco no abrir, Esc para fechar e trava a rolagem do fundo. */
export function useModal<T extends HTMLElement>(open: boolean, onClose?: () => void) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (!open) return
    const anterior = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.()
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      anterior?.focus?.()
    }
  }, [open, onClose])
  return ref
}
