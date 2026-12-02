import { Camera, User } from 'lucide-react'
import { cx } from './cx'

type Props = { name?: string; src?: string; size?: number; editable?: boolean; className?: string }

/** Avatar do usuário: a foto de perfil, quando existe, ou a inicial do nome (sem nome, o ícone de pessoa). */
export function Avatar({ name, src, size = 44, editable, className }: Props) {
  const inicial = (name ?? '').trim().charAt(0).toUpperCase()
  return (
    <span
      className={cx('bb-avatar', src && 'has-photo', className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      role="img"
      aria-label={src ? `Foto de perfil${name ? ` de ${name}` : ''}` : name ? `Avatar de ${name}` : 'Avatar'}
    >
      {src ? <img src={src} alt="" /> : inicial || <User size={Math.round(size * 0.5)} aria-hidden />}
      {editable && (
        <span className="bb-avatar-edit" aria-hidden>
          <Camera size={14} strokeWidth={2.25} />
        </span>
      )}
    </span>
  )
}
