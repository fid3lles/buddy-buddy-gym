import { Check } from 'lucide-react'
import type { Tema } from '../../types'
import { cx } from './cx'

const TEMAS: { id: Tema; label: string }[] = [
  { id: 'dark', label: 'Escuro' },
  { id: 'light', label: 'Claro' },
  { id: 'system', label: 'Seguir o sistema' },
]

/** Miniatura do Painel desenhada com os tokens do tema (data-theme na própria miniatura). */
function Miniatura({ tema }: { tema: 'dark' | 'light' }) {
  return (
    <span className="bb-theme-mini" data-theme={tema} aria-hidden>
      <i className="bb-tm-hello" />
      <i className="bb-tm-days" />
      <i className="bb-tm-card">
        <b />
      </i>
      <i className="bb-tm-nav" />
    </span>
  )
}

/** Escolha do tema: Escuro, Claro ou Seguir o sistema, cada um com uma miniatura do Painel. */
export function ThemePicker({ value, onChange, className }: { value: Tema; onChange: (t: Tema) => void; className?: string }) {
  return (
    <div className={cx('bb-themes', className)} role="radiogroup" aria-label="Tema do app">
      {TEMAS.map((t) => {
        const on = value === t.id
        return (
          <button key={t.id} type="button" role="radio" aria-checked={on} className="bb-theme" onClick={() => onChange(t.id)}>
            {t.id === 'system' ? (
              <span className="bb-theme-split">
                <Miniatura tema="dark" />
                <Miniatura tema="light" />
              </span>
            ) : (
              <Miniatura tema={t.id} />
            )}
            <span className="bb-theme-label">
              <span className="bb-choice-radio" aria-hidden>
                {on && <Check size={12} strokeWidth={3} />}
              </span>
              <span>{t.label}</span>
            </span>
          </button>
        )
      })}
    </div>
  )
}
