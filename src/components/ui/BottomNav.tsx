import { ChartLine, Dumbbell, House, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import { NavLink } from 'react-router'

type Item = { to: string; label: string; icon: LucideIcon }

const NAV_ITEMS: Item[] = [
  { to: '/', label: 'Painel', icon: House },
  { to: '/meu-treino', label: 'Meu treino', icon: Dumbbell },
  { to: '/evolucao', label: 'Evolução', icon: ChartLine },
  { to: '/configuracoes', label: 'Ajustes', icon: SlidersHorizontal },
]

/** Navegação principal, fixa no rodapé de todas as telas. */
export function BottomNav() {
  return (
    <nav className="bb-nav" aria-label="Navegação principal">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className="bb-nav-item">
          <span className="bb-nav-pill">
            <Icon size={20} aria-hidden />
          </span>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
