import { Minus, Plus } from 'lucide-react'

type Props = { label: string; value: number; min?: number; max?: number; step?: number; onChange: (v: number) => void }

/** Número com − / + (séries, repetições). */
export function NumberField({ label, value, min = 0, max = 999, step = 1, onChange }: Props) {
  const set = (n: number) => onChange(Math.max(min, Math.min(max, n)))
  return (
    <div className="bb-num" role="group" aria-label={label}>
      <span className="bb-field-label" aria-hidden>
        {label}
      </span>
      <div className="bb-num-box">
        <button type="button" aria-label={`Diminuir ${label.toLowerCase()}`} disabled={value <= min} onClick={() => set(value - step)}>
          <Minus size={18} strokeWidth={2.5} aria-hidden />
        </button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label={`Aumentar ${label.toLowerCase()}`} disabled={value >= max} onClick={() => set(value + step)}>
          <Plus size={18} strokeWidth={2.5} aria-hidden />
        </button>
      </div>
    </div>
  )
}
