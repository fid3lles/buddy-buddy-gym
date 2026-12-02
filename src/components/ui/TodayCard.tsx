import { Activity, BicepsFlexed, Check, ChevronRight } from 'lucide-react'
import { Button } from './Button'
import { cx } from './cx'
import { StatusBadge } from './StatusBadge'

type Props = {
  letter: string
  title: string
  /** Número de exercícios. */
  count?: number
  /** pending: antes de iniciar · started: em andamento · complete/partial: finalizado (mensagem de sucesso). */
  status?: 'pending' | 'started' | 'complete' | 'partial'
  onAction?: () => void
  actionLabel?: string
  /** Ex.: "Reposição · Treino C". Padrão: "Treino de hoje · D". */
  eyebrow?: string
  /** Texto extra na linha de detalhes (ex.: "substitui o D hoje"). */
  note?: string
  successTitle?: string
  successText?: string
}

/** Card do treino do dia no Painel: atalho para o Treinar. Depois de encerrado, mostra a mensagem de sucesso. */
export function TodayCard({
  letter,
  title,
  count,
  status = 'pending',
  onAction,
  actionLabel,
  eyebrow,
  note,
  successTitle,
  successText,
}: Props) {
  const ended = status === 'complete' || status === 'partial'
  const parcial = status === 'partial'
  const qtd = count != null ? `${count} ${count === 1 ? 'exercício' : 'exercícios'}` : null
  return (
    <section className={cx('bb-card', 'bb-today', ended && 'is-ended')} data-status={status}>
      <div className="bb-today-row">
        <span className="bb-today-letter" aria-hidden>
          {ended ? <Check size={34} strokeWidth={2.75} /> : letter}
        </span>
        <div className="bb-today-info">
          {ended ? (
            <StatusBadge status={status}>{`${parcial ? 'Parcial' : 'Completo'} · Treino ${letter}`}</StatusBadge>
          ) : status === 'started' ? (
            <StatusBadge status="progress">{`Em andamento · Treino ${letter}`}</StatusBadge>
          ) : (
            <StatusBadge status="focus">{eyebrow || `Treino de hoje · ${letter}`}</StatusBadge>
          )}
          <h3 className="bb-today-title">{ended ? successTitle || (parcial ? 'Treino registrado!' : 'Treino concluído!') : title}</h3>
          <p className="bb-today-meta">
            {ended
              ? successText || `${title} ${parcial ? 'foi encerrado e já conta na semana.' : 'foi registrado. Bom descanso!'}`
              : [qtd, note].filter(Boolean).join(' · ')}
          </p>
        </div>
      </div>
      {!ended && (
        <Button block glow icon={status === 'started' ? Activity : BicepsFlexed} iconRight={ChevronRight} onClick={onAction}>
          {actionLabel || (status === 'started' ? 'Continuar treino' : 'Começar treino')}
        </Button>
      )}
    </section>
  )
}
