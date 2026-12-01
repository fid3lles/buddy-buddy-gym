import { ChevronRight } from 'lucide-react'

type Props = { title: string; subtitle?: string; actionLabel?: string; onAction?: () => void }

export function SectionHeader({ title, subtitle, actionLabel, onAction }: Props) {
  return (
    <div className="bb-sh">
      <div>
        <h2>{title}</h2>
        {subtitle && <p className="bb-sh-sub">{subtitle}</p>}
      </div>
      {actionLabel && (
        <button type="button" onClick={onAction}>
          {actionLabel}
          <ChevronRight size={16} aria-hidden />
        </button>
      )}
    </div>
  )
}
