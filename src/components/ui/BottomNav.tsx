import { BicepsFlexed, ChartLine, Dumbbell, House, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router'
import { hojeISO } from '../../lib/datas'
import { sessaoEmAndamento } from '../../lib/rotacao'
import { useTreinoStore } from '../../store/useTreinoStore'
import { cx } from './cx'

type Item = { to: string; label: string; icon: LucideIcon; primary?: boolean }

const NAV_ITEMS: Item[] = [
  { to: '/', label: 'Painel', icon: House },
  { to: '/meus-treinos', label: 'Meus treinos', icon: Dumbbell },
  { to: '/treinar', label: 'Treinar', icon: BicepsFlexed, primary: true },
  { to: '/evolucao', label: 'Evolução', icon: ChartLine },
  { to: '/configuracoes', label: 'Ajustes', icon: SlidersHorizontal },
]

/**
 * Navegação principal, fixa no rodapé de todas as telas. Treinar é o botão de destaque no centro. Com um treino em
 * andamento (em qualquer aba, inclusive na própria Treinar), ele ganha um arco de luz girando em volta e o ícone
 * "respira"; o botão em si não se move.
 */
export function BottomNav() {
  const [hoje] = useState(hojeISO)
  const emAndamento = useTreinoStore((s) => !!sessaoEmAndamento(s.sessoes, hoje))
  return (
    <nav className="bb-nav" aria-label="Navegação principal">
      {NAV_ITEMS.map(({ to, label, icon: Icon, primary }) =>
        primary ? (
          <NavLink
            key={to}
            to={to}
            className={cx('bb-nav-item', 'bb-nav-primary', emAndamento && 'is-live')}
            aria-label={emAndamento ? `${label}: treino em andamento` : label}
            title={emAndamento ? `${label} · treino em andamento` : label}
          >
            <span className="bb-nav-fab">
              {emAndamento && <span className="bb-nav-live" aria-hidden />}
              <Icon size={26} strokeWidth={2} aria-hidden />
            </span>
          </NavLink>
        ) : (
          <NavLink key={to} to={to} end={to === '/'} className="bb-nav-item">
            <span className="bb-nav-pill">
              <Icon size={20} aria-hidden />
            </span>
            {label}
          </NavLink>
        ),
      )}
    </nav>
  )
}
