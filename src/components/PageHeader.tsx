import type { ReactNode } from 'react'

type Props = { eyebrow?: string; title: string; aside?: ReactNode }

/** Cabeçalho de vidro no topo das telas (rola junto com o conteúdo). */
export function PageHeader({ eyebrow, title, aside }: Props) {
  return (
    <header className="pd-top bb-glass">
      <div className="min-w-0">
        {eyebrow && <p className="text-body-sm text-ink-muted">{eyebrow}</p>}
        <h1 className="text-title-lg mt-0.5">{title}</h1>
      </div>
      {aside}
    </header>
  )
}
