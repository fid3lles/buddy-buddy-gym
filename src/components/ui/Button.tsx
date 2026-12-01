import type { LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes } from 'react'
import { cx } from './cx'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  icon?: LucideIcon
  iconRight?: LucideIcon
  block?: boolean
  glow?: boolean
}

export function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight, block, glow, className, children, ...rest }: Props) {
  const s = size === 'sm' ? 16 : 18
  return (
    <button
      type="button"
      {...rest}
      className={cx('bb-btn', `bb-btn-${variant}`, `bb-btn-${size}`, block && 'bb-btn-block', glow && 'bb-btn-glow', className)}
    >
      {Icon && <Icon size={s} aria-hidden />}
      {children}
      {IconRight && <IconRight size={s} aria-hidden />}
    </button>
  )
}
