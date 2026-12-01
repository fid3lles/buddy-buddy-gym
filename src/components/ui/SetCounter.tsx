import { Check, Minus, Plus } from 'lucide-react'
import { cx } from './cx'

type Props = { total: number; done: number; onChange: (n: number) => void }

/** Contador de séries do exercício atual: − desfaz, + (grande, laranja) registra a próxima série. */
export function SetCounter({ total, done: feitas, onChange }: Props) {
  const done = Math.max(0, Math.min(total, feitas))
  const complete = done >= total
  const set = (v: number) => onChange(Math.max(0, Math.min(total, v)))
  return (
    <div className={cx('bb-counter', complete && 'is-complete')}>
      <button
        type="button"
        className="bb-counter-btn bb-counter-minus"
        aria-label="Desfazer última série"
        disabled={done === 0}
        onClick={() => set(done - 1)}
      >
        <Minus size={22} strokeWidth={2.5} aria-hidden />
      </button>
      <div className="bb-counter-mid" aria-live="polite">
        <div className="bb-counter-val">
          <b>{done}</b>
          <span>/{total}</span>
        </div>
        <div className="bb-counter-lbl">{complete ? 'Séries concluídas' : 'séries feitas'}</div>
        <div className="bb-counter-dots" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <i key={i} className={i < done ? 'on' : ''} />
          ))}
        </div>
      </div>
      <button
        type="button"
        className="bb-counter-btn bb-counter-plus"
        aria-label={complete ? 'Todas as séries registradas' : `Registrar série ${done + 1}`}
        disabled={complete}
        onClick={() => set(done + 1)}
      >
        {complete ? <Check size={28} strokeWidth={2.5} aria-hidden /> : <Plus size={28} strokeWidth={2.5} aria-hidden />}
      </button>
    </div>
  )
}
