export type Dia = { iso: string; semana: string; dia: string; mes: string; estado?: 'done' | 'skipped'; hoje?: boolean }

export function DayStrip({ dias, label = 'Dias da semana' }: { dias: Dia[]; label?: string }) {
  return (
    <ol className="bb-days" aria-label={label}>
      {dias.map((d) => (
        <li
          key={d.iso}
          className="bb-day"
          data-state={d.estado}
          data-today={d.hoje || undefined}
          aria-current={d.hoje ? 'date' : undefined}
          aria-label={`${d.semana} ${d.dia}${d.estado === 'done' ? ', treino concluído' : d.estado === 'skipped' ? ', treino pulado' : ''}`}
        >
          <small>{d.semana}</small>
          <b>{d.dia}</b>
          <small>{d.mes}</small>
          <i />
        </li>
      ))}
    </ol>
  )
}
