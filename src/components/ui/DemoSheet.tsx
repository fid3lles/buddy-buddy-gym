import { Dumbbell, Play } from 'lucide-react'
import { DemoVideo } from './DemoVideo'
import { Sheet } from './Sheet'

type Props = {
  open: boolean
  title: string
  /** Exercício do banco (tem ou terá demonstração). Customizados não têm. */
  hasDemo?: boolean
  /** URL do MP4 da demonstração, quando já baixado. */
  video?: string
  poster?: string
  muscles?: { primary?: string; secondary?: string }
  tip?: string
  onClose: () => void
}

/** Popup com a demonstração de execução do exercício (MP4 em loop, mudo). */
export function DemoSheet({ open, title, hasDemo = true, video, poster, muscles, tip, onClose }: Props) {
  return (
    <Sheet open={open} eyebrow="Como executar" title={title} onClose={onClose}>
      {video ? (
        <DemoVideo src={video} poster={poster} title={title} />
      ) : (
        <div className="bb-sheet-media">
          <div className="bb-sheet-ph">
            {hasDemo ? <Play size={36} aria-hidden /> : <Dumbbell size={36} aria-hidden />}
            <span>{hasDemo ? 'Demonstração em breve' : 'Este exercício não tem demonstração'}</span>
          </div>
        </div>
      )}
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
