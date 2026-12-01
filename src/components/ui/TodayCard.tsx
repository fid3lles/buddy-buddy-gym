import { ChevronRight, Dumbbell, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './Button'
import { StatusBadge } from './StatusBadge'

type Props = {
  eyebrow: string
  title: string
  meta?: Array<{ icon?: LucideIcon; text: string }>
  actionLabel: string
  onAction?: () => void
  actionDisabled?: boolean
  media?: ReactNode
}

export function TodayCard({ eyebrow, title, meta = [], actionLabel, onAction, actionDisabled, media }: Props) {
  return (
    <section className="bb-card bb-today">
      <div>
        <StatusBadge status="focus">{eyebrow}</StatusBadge>
        <h3 className="bb-today-title">{title}</h3>
        {meta.length > 0 && (
          <div className="bb-today-meta">
            {meta.map(({ icon: Icon, text }) => (
              <span key={text}>
                {Icon && <Icon size={14} aria-hidden />}
                {text}
              </span>
            ))}
          </div>
        )}
        <Button size="sm" iconRight={ChevronRight} glow={!actionDisabled} onClick={onAction} disabled={actionDisabled}>
          {actionLabel}
        </Button>
      </div>
      <div className="bb-today-media">{media ?? <Dumbbell size={36} strokeWidth={1.75} aria-hidden />}</div>
    </section>
  )
}
