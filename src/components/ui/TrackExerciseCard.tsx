import { BicepsFlexed, ChevronRight, Hourglass, Play } from 'lucide-react'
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
  /** URL da miniatura do exercício. Sem ela, o botão "Ver execução" não aparece. */
  thumb?: string
  onChange: (n: number) => void
  onDemo?: () => void
  onLater?: () => void
  onNext?: () => void
  nextLabel?: string
  /** Antes de iniciar o treino: "Começar treino" no lugar do contador de séries, sem "Fazer depois". */
  notStarted?: boolean
  onStart?: () => void
  /** Texto do selo antes de iniciar (ex.: "Primeiro · 1 de 7"). */
  firstLabel?: string
}

/** Card do exercício atual no Acompanhamento de treino. */
export function TrackExerciseCard(p: Props) {
  const complete = p.done >= p.sets
  return (
    <section className={cx('bb-card', 'bb-track', complete && 'is-complete')} aria-label={`Exercício atual: ${p.name}`}>
      <div className="bb-track-top">
        <div className="bb-track-info">
          {complete ? (
            <StatusBadge status="done">Concluído</StatusBadge>
          ) : p.notStarted ? (
            <StatusBadge status="pending">{p.firstLabel || 'Primeiro exercício'}</StatusBadge>
          ) : (
            <StatusBadge status="current">{p.position || 'Agora'}</StatusBadge>
          )}
          <h2 className="bb-track-name">{p.name}</h2>
          <div className="bb-track-meta">
            <span>{p.sets} séries</span>
            {p.reps && <span>{p.reps} reps</span>}
            <span className={p.load ? '' : 'is-empty'}>{textoCarga(p.load)}</span>
          </div>
        </div>
        {p.thumb && (
          <button type="button" className="bb-track-demo" onClick={p.onDemo} aria-label={`Ver execução de ${p.name}`}>
            <img src={p.thumb} alt="" loading="lazy" />
            <span className="bb-track-demo-ico">
              <Play size={18} strokeWidth={2.25} aria-hidden />
            </span>
            <small>Ver execução</small>
          </button>
        )}
      </div>
      {p.notStarted ? (
        <div className="bb-track-start">
          <Button block size="lg" glow icon={BicepsFlexed} onClick={p.onStart}>
            Começar treino
          </Button>
        </div>
      ) : (
        <SetCounter total={p.sets} done={p.done} onChange={p.onChange} />
      )}
      {!p.notStarted && (complete ? p.onNext : p.onLater) && (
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
