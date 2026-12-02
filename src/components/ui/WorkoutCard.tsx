import { ChevronRight, GripVertical, Trash2 } from 'lucide-react'
import type { CSSProperties, HTMLAttributes, Ref } from 'react'
import { desenharIconeTreino } from '../../lib/iconesTreino'
import type { IconeTreino } from '../../types'
import { cx } from './cx'

type Props = {
  letter: string
  icon?: IconeTreino
  name: string
  count?: number
  /** Modo de edição da lista: cartão tracejado, alça de arrastar e lixeira. */
  reordering?: boolean
  isNew?: boolean
  isNext?: boolean
  dragging?: boolean
  onDelete?: () => void
  /** Fora do modo de edição, o cartão inteiro é tocável e abre a edição do treino. */
  onOpen?: () => void
  /** Para o arrastar (dnd-kit): ref do cartão, estilo e props da alça. */
  rowRef?: Ref<HTMLDivElement>
  style?: CSSProperties
  handleRef?: Ref<HTMLButtonElement>
  handleProps?: HTMLAttributes<HTMLButtonElement>
}

/** Cartão de um treino em Meus treinos: letra automática, ícone, nome e número de exercícios. */
export function WorkoutCard(p: Props) {
  const meta = [p.count != null ? `${p.count} ${p.count === 1 ? 'exercício' : 'exercícios'}` : null, p.isNext ? 'próximo da rotação' : null]
    .filter(Boolean)
    .join(' · ')
  const abrir = !p.reordering ? p.onOpen : undefined
  return (
    <div
      ref={p.rowRef}
      style={p.style}
      className={cx(
        'bb-card',
        'bb-wcard',
        p.reordering && 'is-reordering',
        abrir && 'is-openable',
        p.dragging && 'is-dragging',
        p.isNew && 'is-new',
      )}
      {...(abrir && {
        role: 'button',
        tabIndex: 0,
        'aria-label': `Editar treino ${p.letter}: ${p.name}`,
        onClick: abrir,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            abrir()
          }
        },
      })}
    >
      {p.reordering && (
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
      <span className="bb-wcard-letter" aria-label={`Treino ${p.letter}`}>
        {p.letter}
      </span>
      <span className="bb-wcard-ico" aria-hidden>
        {desenharIconeTreino(p.icon, 22)}
      </span>
      <span className="bb-wcard-body">
        <span className="bb-wcard-name">{p.name}</span>
        {meta && <span className="bb-wcard-meta">{meta}</span>}
      </span>
      {p.reordering
        ? p.onDelete && (
            <button type="button" className="bb-icon-btn bb-icon-btn-danger" aria-label={`Excluir treino ${p.letter}`} onClick={p.onDelete}>
              <Trash2 size={18} aria-hidden />
            </button>
          )
        : abrir && (
            <span className="bb-wcard-chev" aria-hidden>
              <ChevronRight size={18} />
            </span>
          )}
    </div>
  )
}
