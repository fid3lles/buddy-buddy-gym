import { Check, GripVertical } from 'lucide-react'
import type { CSSProperties, HTMLAttributes, Ref } from 'react'
import { Button } from './Button'
import { cx } from './cx'
import { StatusBadge } from './StatusBadge'
import { textoCarga } from '../../lib/formato'

type Props = {
  index?: number
  name: string
  sets: number
  reps?: string
  load?: string
  done?: number
  status?: 'done'
  onNow?: () => void
  dragging?: boolean
  /** Para o arrastar (dnd-kit): ref do item, estilo de transformação e props da alça. */
  rowRef?: Ref<HTMLDivElement>
  style?: CSSProperties
  handleRef?: Ref<HTMLButtonElement>
  handleProps?: HTMLAttributes<HTMLButtonElement>
}

/** Linha da fila "Próximos" (reordenável pela alça) ou da lista "Feitos". */
export function QueueRow(p: Props) {
  const meta = [`${p.sets} séries`, p.reps && `${p.reps} reps`, textoCarga(p.load)].filter(Boolean).join(' · ')
  const parcial = !!p.done && p.done < p.sets
  const feito = p.status === 'done'
  return (
    <div ref={p.rowRef} style={p.style} className={cx('bb-queue', p.dragging && 'is-dragging', feito && 'is-done')}>
      {feito ? (
        <span className="bb-queue-grip is-static">
          <Check size={18} strokeWidth={2.5} aria-hidden />
        </span>
      ) : (
        <button
          ref={p.handleRef}
          type="button"
          className="bb-queue-grip"
          aria-label={`Arrastar para reordenar: ${p.name}`}
          {...p.handleProps}
        >
          <GripVertical size={18} aria-hidden />
        </button>
      )}
      <span className="bb-queue-body">
        <span className="bb-queue-name">
          {p.index != null && <em>{p.index}</em>}
          {p.name}
        </span>
        <span className="bb-queue-meta">{meta}</span>
      </span>
      {parcial && <span className="bb-queue-count">{p.done}/{p.sets}</span>}
      {feito ? (
        <StatusBadge status="done" />
      ) : (
        p.onNow && (
          <Button variant="secondary" size="sm" onClick={p.onNow} aria-label={`Fazer agora: ${p.name}`}>
            Agora
          </Button>
        )
      )}
    </div>
  )
}
