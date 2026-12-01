import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { PageHeader } from '../components/PageHeader'

type Props = { title: string; text: string; icon: LucideIcon; children?: ReactNode }

/** Tela provisória das seções que ainda serão construídas. `children` aparece abaixo do aviso. */
export function EmBreve({ title, text, icon: Icon, children }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={title} />
      <section className="bb-card flex flex-col items-center gap-3 px-5 py-10 text-center">
        <span className="bb-stat-ico size-12">
          <Icon size={22} aria-hidden />
        </span>
        <h2 className="text-title">Em construção</h2>
        <p className="text-body-sm max-w-[280px] text-ink-muted">{text}</p>
      </section>
      {children}
    </div>
  )
}
