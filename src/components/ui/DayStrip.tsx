export type EstadoDia = 'done' | 'partial' | 'skipped' | 'restored'

export type Dia = { iso: string; semana: string; dia: string; letra?: string; estado?: EstadoDia; hoje?: boolean }

const DESCRICAO: Record<EstadoDia, string> = { done: 'feito', partial: 'parcial', skipped: 'pulado', restored: 'reposto' }

/** Semana atual em sete colunas, com a letra do treino em cada dia registrado. Use com DaysLegend. */
export function DayStrip({ dias, label = 'Treinos da semana' }: { dias: Dia[]; label?: string }) {
  return (
    <ol className="bb-days" aria-label={label}>
      {dias.map((d) => {
        const desc =
          `${d.semana} ${d.dia}${d.hoje ? ', hoje' : ''}` +
          (d.estado ? `, ${d.letra ? `treino ${d.letra} ` : ''}${DESCRICAO[d.estado]}` : '')
        return (
          <li
            key={d.iso}
            className="bb-day"
            data-state={d.estado}
            data-today={d.hoje || undefined}
            aria-current={d.hoje ? 'date' : undefined}
            aria-label={desc}
          >
            <small aria-hidden>{d.hoje ? 'Hoje' : d.semana}</small>
            <b aria-hidden>{d.dia}</b>
            <span className="bb-day-mark" aria-hidden>
              {d.letra ?? ''}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Legenda do DayStrip: o estado não depende só da cor. */
export function DaysLegend() {
  return (
    <div className="bb-days-legend" aria-hidden>
      <span>
        <i className="is-done" />
        Feito
      </span>
      <span>
        <i className="is-partial" />
        Parcial
      </span>
      <span>
        <i className="is-skipped" />
        Pulado
      </span>
    </div>
  )
}
