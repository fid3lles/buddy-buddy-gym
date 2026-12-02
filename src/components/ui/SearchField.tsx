import { Search, X } from 'lucide-react'

type Props = { value: string; onChange: (v: string) => void; placeholder?: string; label?: string }

export function SearchField({ value, onChange, placeholder = 'Buscar exercício', label = 'Buscar exercício' }: Props) {
  return (
    <div className="bb-search">
      <Search size={20} aria-hidden />
      <input type="search" value={value} placeholder={placeholder} aria-label={label} onChange={(e) => onChange(e.target.value)} />
      {value && (
        <button type="button" className="bb-search-clear" aria-label="Limpar busca" onClick={() => onChange('')}>
          <X size={16} aria-hidden />
        </button>
      )}
    </div>
  )
}
