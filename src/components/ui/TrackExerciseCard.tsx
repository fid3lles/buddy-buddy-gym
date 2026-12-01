import { ChevronRight, Dumbbell, Hourglass, Play } from 'lucide-react'
import { Button } from './Button'
import { cx } from './cx'
import { SetCounter } from './SetCounter'
import { textoCarga } from '../../lib/formato'
import { StatusBadge } from './StatusBadge'

type Props = {
  name: string
  sets: number
  reps?: string
  load?: string
  done: number
  position?: string
  hasDemo?: boolean
  onChange: (n: number) => void
  onDemo?: () => void
  onLater?: () => void
  onNext?: () => void
  nextLabel?: string
}


/** Card do exercício atual no Acompanhamento de treino. */
export function TrackExerciseCard(p: Props) {
  const complete = p.done >= p.sets
  const semDemo = p.hasDemo === false
  return (
    <section className={cx('bb-card', 'bb-track', complete && 'is-complete')} aria-label={`Exercício atual: ${p.name}`}>
      <div className="bb-track-top">
        <div className="bb-track-info">
          <StatusBadge status={complete ? 'done' : 'current'}>{complete ? 'Concluído' : p.position || 'Agora'}</StatusBadge>
          <h2 className="bb-track-name">{p.name}</h2>
          <div className="bb-track-meta">
            <span>{p.sets} séries</span>
            {p.reps && <span>{p.reps} reps</span>}
            <span className={p.load ? '' : 'is-empty'}>{textoCarga(p.load)}</span>
          </div>
        </div>
        <button
          type="button"
          className="bb-track-demo"
          onClick={p.onDemo}
          disabled={semDemo}
          aria-label={semDemo ? 'Exercício sem demonstração' : `Ver execução de ${p.name}`}
        >
          <span className="bb-track-demo-ico">
            {semDemo ? <Dumbbell size={18} strokeWidth={2.25} aria-hidden /> : <Play size={18} strokeWidth={2.25} aria-hidden />}
          </span>
          <small>{semDemo ? 'Sem vídeo' : 'Ver execução'}</small>
        </button>
      </div>
      <SetCounter total={p.sets} done={p.done} onChange={p.onChange} />
      {(complete ? p.onNext : p.onLater) && (
        <div className="bb-track-actions">
          {complete ? (
            <Button block glow iconRight={ChevronRight} onClick={p.onNext}>
              {p.nextLabel || 'Próximo exercício'}
            </Button>
          ) : (
            <Button variant="secondary" size="sm" icon={Hourglass} onClick={p.onLater}>
              Fazer depois
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
