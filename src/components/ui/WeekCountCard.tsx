type Letra = { letter: string; state: 'done' | 'partial' }

type Props = { count: number; complete: number; partial: number; letters: Letra[]; label?: string }

/** Treinos feitos na semana (parciais contam, pulados não), com as letras dos treinos. */
export function WeekCountCard({ count, complete, partial, letters, label = 'Treinos feitos na semana' }: Props) {
  const partes = [
    complete ? `${complete} ${complete === 1 ? 'completo' : 'completos'}` : null,
    partial ? `${partial} ${partial === 1 ? 'parcial' : 'parciais'}` : null,
  ].filter(Boolean)
  return (
    <section className="bb-card bb-week">
      <div className="bb-week-main">
        <p className="bb-week-label">{label}</p>
        <div className="bb-week-num">
          <b>{count}</b>
          <span>{count === 1 ? 'treino' : 'treinos'}</span>
        </div>
        {partes.length > 0 && <p className="bb-week-break">{partes.join(' · ')}</p>}
      </div>
      {letters.length > 0 && (
        <div className="bb-week-letters" role="img" aria-label={`Treinos feitos: ${letters.map((l) => l.letter).join(', ')}`}>
          {letters.map((l, i) => (
            <span key={i} className="bb-week-token" data-state={l.state} title={l.state === 'partial' ? 'Parcial' : 'Completo'}>
              {l.letter}
            </span>
          ))}
        </div>
      )}
    </section>
  )
}
