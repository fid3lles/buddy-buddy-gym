import { Plus, type LucideIcon } from 'lucide-react'
import { cx } from './cx'
import { Portal } from './Portal'

export type AcaoFab = {
  id: string
  label: string
  icon: LucideIcon
  onClick?: () => void
  disabled?: boolean
  /** Entra no rótulo de acessibilidade quando a ação está desabilitada. */
  disabledHint?: string
  hidden?: boolean
  /** Círculo em degradê (ação principal do menu). */
  primary?: boolean
  badge?: number
}

/** Distância (px) do centro do botão principal ao centro de cada ação, e o ângulo entre ações vizinhas. */
const RAIO = 80
const PASSO_GRAUS = 45

/**
 * Ações em leque ao redor do botão principal, centradas na diagonal de 45° (para cima e para a esquerda): uma ação
 * fica na diagonal; com mais de uma, elas se abrem simetricamente em volta dela, à mesma distância do botão.
 */
function posicaoDaAcao(i: number, total: number): React.CSSProperties {
  const graus = 45 + (i - (total - 1) / 2) * PASSO_GRAUS
  const rad = (graus * Math.PI) / 180
  return { '--i': i, '--dx': `${(RAIO * Math.cos(rad)).toFixed(1)}px`, '--dy': `${(RAIO * Math.sin(rad)).toFixed(1)}px` } as React.CSSProperties
}

type Props = {
  open: boolean
  onToggle: () => void
  actions: AcaoFab[]
  label?: string
  closeLabel?: string
}

/**
 * Botão principal flutuante (Meus treinos): círculo no canto inferior direito, acima do menu. Aberto, o + gira para
 * X e as ações aparecem como círculos só com ícone, em leque ao redor dele, centradas na diagonal.
 */
export function ActionFab({
  open,
  onToggle,
  actions,
  label = 'Abrir ações e editar treinos',
  closeLabel = 'Sair do modo de edição',
}: Props) {
  const visiveis = actions.filter((a) => !a.hidden)
  return (
    <Portal>
      <div className={cx('bb-fab', open && 'is-open')}>
        <div className="bb-fab-actions" id="bb-fab-menu" aria-hidden={!open}>
          {visiveis.map((a, i) => (
            <button
              key={a.id}
              type="button"
              className={cx('bb-fab-action', a.primary && 'is-primary')}
              style={posicaoDaAcao(i, visiveis.length)}
              disabled={a.disabled}
              tabIndex={open ? 0 : -1}
              aria-label={a.label + (a.badge ? ` (${a.badge})` : '') + (a.disabled && a.disabledHint ? `: ${a.disabledHint}` : '')}
              title={a.label}
              onClick={a.onClick}
            >
              <a.icon size={22} strokeWidth={2.5} aria-hidden />
              {!!a.badge && (
                <b className="bb-fab-badge" aria-hidden>
                  {a.badge}
                </b>
              )}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="bb-fab-main"
          aria-expanded={open}
          aria-controls="bb-fab-menu"
          aria-label={open ? closeLabel : label}
          onClick={onToggle}
        >
          <Plus size={28} strokeWidth={2.5} aria-hidden />
        </button>
      </div>
    </Portal>
  )
}
