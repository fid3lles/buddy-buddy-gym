import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { cx } from './cx'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; error?: string; suffix?: ReactNode }

/** Campo de texto: rótulo acima, fundo rebaixado e foco laranja. */
export function TextField({ label, hint, error, suffix, className, id, ...rest }: Props) {
  const gerado = useId()
  const campoId = id ?? gerado
  const ajudaId = `${campoId}-ajuda`
  return (
    <div className={cx('bb-field', error && 'has-error', className)}>
      <label className="bb-field-label" htmlFor={campoId}>
        {label}
      </label>
      <span className="bb-field-box">
        <input id={campoId} type="text" aria-describedby={hint || error ? ajudaId : undefined} aria-invalid={!!error || undefined} {...rest} />
        {suffix}
      </span>
      {error ? (
        <span id={ajudaId} className="bb-field-error">
          {error}
        </span>
      ) : (
        hint && (
          <span id={ajudaId} className="bb-field-hint">
            {hint}
          </span>
        )
      )}
    </div>
  )
}
