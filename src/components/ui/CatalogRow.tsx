import { Check, Dumbbell, Image, Plus } from 'lucide-react'
import { cx } from './cx'

type Props = { name: string; meta: string; custom?: boolean; added?: boolean; thumb?: string; onAdd: () => void }

/**
 * Linha de resultado da busca no banco de exercícios. O card inteiro é tocável: abre a configuração do exercício
 * (séries, repetições e carga); se ele já está no treino, abre a mesma configuração para editar.
 */
export function CatalogRow({ name, meta, custom, added, thumb, onAdd }: Props) {
  return (
    <button
      type="button"
      className={cx('bb-cat', added && 'is-added')}
      onClick={onAdd}
      aria-label={added ? `${name}: já está no treino. Toque para editar` : `Adicionar ${name}`}
    >
      <span className="bb-cat-thumb">
        {thumb ? (
          <img src={thumb} alt="" loading="lazy" />
        ) : custom ? (
          <Dumbbell size={20} strokeWidth={1.75} aria-hidden />
        ) : (
          <Image size={20} strokeWidth={1.75} aria-hidden />
        )}
      </span>
      <span className="bb-cat-body">
        <span className="bb-cat-name">{name}</span>
        <span className="bb-cat-meta">{meta}</span>
      </span>
      {added ? (
        <span className="bb-cat-added" aria-hidden>
          <Check size={16} strokeWidth={2.75} />
          No treino
        </span>
      ) : (
        // Só visual: o toque vale para o card inteiro.
        <span className="bb-btn bb-btn-secondary bb-btn-sm" aria-hidden>
          <Plus size={16} />
          Adicionar
        </span>
      )}
    </button>
  )
}
