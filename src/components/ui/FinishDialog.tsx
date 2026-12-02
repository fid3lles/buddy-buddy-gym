import { Check, Flag, Trophy } from 'lucide-react'
import { Button } from './Button'
import { cx } from './cx'
import { Portal } from './Portal'
import { useModal } from './useModal'

type Props = {
  open: boolean
  variant: 'complete' | 'partial'
  missing?: Array<{ name: string; text: string }>
  onConfirm: () => void
  onCancel: () => void
}

/** Aviso de encerramento: treino completo (abre sozinho) ou encerramento antes de concluir (Parcial). */
export function FinishDialog({ open, variant, missing = [], onConfirm, onCancel }: Props) {
  const ref = useModal<HTMLDivElement>(open, onCancel)
  if (!open) return null
  const partial = variant === 'partial'
  return (
    <Portal>
      <div className="bb-overlay bb-overlay-center">
        <div ref={ref} className="bb-dialog" role="alertdialog" aria-modal="true" aria-labelledby="bb-dlg-t" tabIndex={-1}>
          <span className={cx('bb-dialog-ico', partial && 'is-partial')}>
            {partial ? <Flag size={28} strokeWidth={2.25} aria-hidden /> : <Trophy size={28} strokeWidth={2.25} aria-hidden />}
          </span>
          <h2 id="bb-dlg-t">{partial ? 'Encerrar antes de concluir?' : 'Treino completo'}</h2>
          <p>
            {partial
              ? 'O treino será registrado como Parcial e o que faltou fica anotado no histórico.'
              : 'Você fez todas as séries. Deseja encerrar e registrar o treino como completo?'}
          </p>
          {partial && missing.length > 0 && (
            <ul className="bb-dialog-list">
              {missing.map((m) => (
                <li key={m.name + m.text}>
                  <span>{m.name}</span>
                  <b>{m.text}</b>
                </li>
              ))}
            </ul>
          )}
          <div className="bb-dialog-actions">
            <Button block glow={!partial} variant={partial ? 'secondary' : 'primary'} icon={partial ? Flag : Check} onClick={onConfirm}>
              {partial ? 'Encerrar como Parcial' : 'Encerrar treino'}
            </Button>
            <Button block variant="ghost" onClick={onCancel}>
              Continuar treinando
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  )
}
