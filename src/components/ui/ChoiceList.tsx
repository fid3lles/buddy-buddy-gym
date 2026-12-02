import { Check } from 'lucide-react'
import { cx } from './cx'

type Opcao<T extends string> = { id: T; label: string; hint?: string }
type Props<T extends string> = { options: Opcao<T>[]; value: T | null; onChange: (id: T) => void; label: string; className?: string }

/** Escolha única em linhas grandes, com rádio que vira um check em degradê (ex.: sexo). */
export function ChoiceList<T extends string>({ options, value, onChange, label, className }: Props<T>) {
  return (
    <div className={cx('bb-choices', className)} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const on = value === o.id
        return (
          <button key={o.id} type="button" role="radio" aria-checked={on} className="bb-choice" onClick={() => onChange(o.id)}>
            <span className="bb-choice-body">
              <span className="bb-choice-label">{o.label}</span>
              {o.hint && <span className="bb-choice-hint">{o.hint}</span>}
            </span>
            <span className="bb-choice-radio" aria-hidden>
              {on && <Check size={14} strokeWidth={3} />}
            </span>
          </button>
        )
      })}
    </div>
  )
}
