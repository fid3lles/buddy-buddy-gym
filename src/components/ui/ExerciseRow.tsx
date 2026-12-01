import { ChevronRight, Dumbbell } from 'lucide-react'
import type { ReactNode } from 'react'
import { StatusBadge, type BadgeStatus } from './StatusBadge'

type Props = {
  index?: number
  name: string
  sets?: number
  reps?: string
  load?: string
  status?: BadgeStatus
  thumb?: ReactNode
  expanded?: boolean
  controls?: string
  onClick?: () => void
}

export function ExerciseRow({ index, name, sets, reps, load, status, thumb, expanded, controls, onClick }: Props) {
  const meta = [sets && `${sets} séries`, reps && `${reps} reps`, load].filter(Boolean).join(' · ')
  return (
    <button
      type="button"
      className="bb-row"
      data-status={status}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
    >
      <span className="bb-row-media">
        <span className="bb-row-thumb">{thumb ?? <Dumbbell size={22} strokeWidth={1.75} aria-hidden />}</span>
        {index != null && <span className="bb-row-num">{index}</span>}
      </span>
      <span className="bb-row-body">
        <span className="bb-row-name">{name}</span>
        {meta && <span className="bb-row-meta">{meta}</span>}
        {status && (
          <span className="bb-row-status">
            <StatusBadge status={status} />
          </span>
        )}
      </span>
      <ChevronRight size={18} className="bb-row-chev" aria-hidden />
    </button>
  )
}
