import { ChevronRight, type LucideIcon } from 'lucide-react'
import { cx } from './cx'

type Props = {
  icon: LucideIcon
  title: string
  subtitle?: string
  /** Valor atual, à direita (ex.: "Escuro"). */
  value?: string
  onClick?: () => void
  /** Ação destrutiva. */
  danger?: boolean
  /** false para ações diretas (sem chevron). */
  chevron?: boolean
  className?: string
}

/** Linha de categoria da lista de Ajustes (também serve para as opções de um Sheet). */
export function SettingsRow({ icon: Icon, title, subtitle, value, onClick, danger, chevron = true, className }: Props) {
  return (
    <button type="button" className={cx('bb-setrow', danger && 'is-danger', className)} onClick={onClick}>
      <span className="bb-setrow-ico">
        <Icon size={20} aria-hidden />
      </span>
      <span className="bb-setrow-body">
        <span className="bb-setrow-title">{title}</span>
        {subtitle && <span className="bb-setrow-sub">{subtitle}</span>}
      </span>
      {value && <span className="bb-setrow-value">{value}</span>}
      {chevron && <ChevronRight size={18} className="bb-setrow-chev" aria-hidden />}
    </button>
  )
}
