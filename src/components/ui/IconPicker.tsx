import { ICONES_TREINO } from '../../lib/iconesTreino'
import type { IconeTreino } from '../../types'

type Props = { value: IconeTreino | null; onChange: (v: IconeTreino) => void; label?: string }

/** Grade com o conjunto fixo de ícones de treino. */
export function IconPicker({ value, onChange, label = 'Ícone do treino' }: Props) {
  return (
    <div className="bb-iconpick" role="radiogroup" aria-label={label}>
      {ICONES_TREINO.map(({ id, label: rotulo, Icon }) => (
        <button key={id} type="button" role="radio" aria-checked={value === id} className="bb-iconpick-item" onClick={() => onChange(id)}>
          <span className="bb-iconpick-ico">
            <Icon size={24} aria-hidden />
          </span>
          <small>{rotulo}</small>
        </button>
      ))}
    </div>
  )
}
