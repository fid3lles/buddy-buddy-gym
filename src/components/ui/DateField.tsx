import { MESES, type DataPartes } from '../../lib/perfil'
import { cx } from './cx'

type Props = { label: string; value: DataPartes; onChange: (v: DataPartes) => void; error?: string; hint?: string; className?: string }

const digitos = (x: string, n: number) => x.replace(/[^0-9]/g, '').slice(0, n)

/** Data em três partes (dia, mês por nome e ano), sem o seletor nativo, que muda muito entre aparelhos. */
export function DateField({ label, value, onChange, error, hint, className }: Props) {
  const mudar = (patch: Partial<DataPartes>) => onChange({ ...value, ...patch })
  return (
    <div className={cx('bb-date', error && 'has-error', className)} role="group" aria-label={label}>
      <span className="bb-field-label">{label}</span>
      <div className="bb-date-row">
        <label className="bb-date-part">
          <small>Dia</small>
          <input
            inputMode="numeric"
            placeholder="DD"
            value={value.d}
            aria-label="Dia"
            onChange={(e) => mudar({ d: digitos(e.target.value, 2) })}
          />
        </label>
        <label className="bb-date-part">
          <small>Mês</small>
          <select value={value.m} aria-label="Mês" onChange={(e) => mudar({ m: e.target.value })}>
            <option value="">Mês</option>
            {MESES.map((m, i) => (
              <option key={m} value={String(i + 1)}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="bb-date-part">
          <small>Ano</small>
          <input
            inputMode="numeric"
            placeholder="AAAA"
            value={value.y}
            aria-label="Ano"
            onChange={(e) => mudar({ y: digitos(e.target.value, 4) })}
          />
        </label>
      </div>
      {error ? <span className="bb-field-error">{error}</span> : hint && <span className="bb-field-hint">{hint}</span>}
    </div>
  )
}
