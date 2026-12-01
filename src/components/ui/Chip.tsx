import type { ReactNode } from 'react'

type Props = { selected?: boolean; onClick?: () => void; children: ReactNode }

/** Pílula de seleção. Sem onClick vira um rótulo estático (ex.: ordem da rotação). */
export function Chip({ selected, onClick, children }: Props) {
  if (!onClick) {
    return (
      <span className="bb-chip" data-selected={selected || undefined} aria-current={selected ? 'step' : undefined}>
        {children}
      </span>
    )
  }
  return (
    <button type="button" className="bb-chip" data-selected={selected || undefined} aria-pressed={!!selected} onClick={onClick}>
      {children}
    </button>
  )
}
