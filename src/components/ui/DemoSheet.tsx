import { Dumbbell, Play } from 'lucide-react'
import { Sheet } from './Sheet'

type Props = {
  open: boolean
  title: string
  hasDemo?: boolean
  muscles?: { primary?: string; secondary?: string }
  tip?: string
  onClose: () => void
}

/** Popup com a demonstração de execução do exercício (MP4 em loop quando houver mídia). */
export function DemoSheet({ open, title, hasDemo = true, muscles, tip, onClose }: Props) {
  return (
    <Sheet open={open} eyebrow="Como executar" title={title} onClose={onClose}>
      <div className="bb-sheet-media">
        <div className="bb-sheet-ph">
          {hasDemo ? <Play size={36} aria-hidden /> : <Dumbbell size={36} aria-hidden />}
          <span>{hasDemo ? 'Demonstração em breve' : 'Este exercício ainda não tem demonstração'}</span>
        </div>
      </div>
      {(muscles?.primary || muscles?.secondary) && (
        <div className="bb-sheet-legend">
          {muscles.primary && (
            <span>
              <i style={{ background: 'var(--muscle-primary)' }} />
              <b>Principal</b>
              {muscles.primary}
            </span>
          )}
          {muscles.secondary && (
            <span>
              <i style={{ background: 'var(--muscle-secondary)' }} />
              <b>Secundário</b>
              {muscles.secondary}
            </span>
          )}
        </div>
      )}
      {tip && <p className="bb-sheet-note rounded-md bg-surface-200 p-3">{tip}</p>}
    </Sheet>
  )
}
