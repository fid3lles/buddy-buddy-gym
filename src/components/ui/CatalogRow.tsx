import { Check, Dumbbell, Image, Plus } from 'lucide-react'
import { Button } from './Button'
import { cx } from './cx'

type Props = { name: string; meta: string; custom?: boolean; added?: boolean; thumb?: string; onAdd: () => void }

/** Linha de resultado da busca no banco de exercícios. */
export function CatalogRow({ name, meta, custom, added, thumb, onAdd }: Props) {
  return (
    <div className={cx('bb-cat', added && 'is-added')}>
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
        <span className="bb-cat-added">
          <Check size={16} strokeWidth={2.75} aria-hidden />
          No treino
        </span>
      ) : (
        <Button variant="secondary" size="sm" icon={Plus} onClick={onAdd} aria-label={`Adicionar ${name}`}>
          Adicionar
        </Button>
      )}
    </div>
  )
}
