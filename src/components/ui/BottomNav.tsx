import { BicepsFlexed, ChartLine, Dumbbell, House, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'

type Item = { to: string; label: string; icon: LucideIcon; primary?: boolean }

const NAV_ITEMS: Item[] = [
  { to: '/', label: 'Painel', icon: House },
  { to: '/meus-treinos', label: 'Meus treinos', icon: Dumbbell },
  { to: '/treinar', label: 'Treinar', icon: BicepsFlexed, primary: true },
  { to: '/evolucao', label: 'Evolução', icon: ChartLine },
  { to: '/configuracoes', label: 'Ajustes', icon: SlidersHorizontal },
]

/** Navegação principal, fixa no rodapé de todas as telas. Treinar é o botão de destaque no centro. */
export function BottomNav() {
  return (
    <nav className="bb-nav" aria-label="Navegação principal">
      {NAV_ITEMS.map(({ to, label, icon: Icon, primary }) =>
        primary ? (
          <NavLink key={to} to={to} className="bb-nav-item bb-nav-primary" aria-label={label} title={label}>
            <span className="bb-nav-fab">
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
