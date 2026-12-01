import type { LucideIcon } from 'lucide-react'

type Props = { label: string; value: string; unit?: string; icon?: LucideIcon }

export function StatCard({ label, value, unit, icon: Icon }: Props) {
  return (
    <div className="bb-card bb-stat">
      <div className="bb-stat-head">
        <span>{label}</span>
        {Icon && (
          <span className="bb-stat-ico">
            <Icon size={16} aria-hidden />
          </span>
        )}
      </div>
      <div className="bb-stat-val">
        {value}
        {unit && <span className="bb-stat-unit">{unit}</span>}
      </div>
    </div>
  )
}
