/** Datas locais no formato AAAA-MM-DD (sem fuso), base de todo o registro de sessões. */
export function paraISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${dia}`
}

export function deISO(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, m - 1, d)
}

export function hojeISO(): string {
  return paraISO(new Date())
}

/** Os sete dias (segunda a domingo) da semana que contém a data. */
export function diasDaSemana(iso: string): string[] {
  const d = deISO(iso)
  const desdeSegunda = (d.getDay() + 6) % 7
  const segunda = new Date(d.getFullYear(), d.getMonth(), d.getDate() - desdeSegunda)
  return Array.from({ length: 7 }, (_, i) =>
    paraISO(new Date(segunda.getFullYear(), segunda.getMonth(), segunda.getDate() + i)),
  )
}

const capitalizar = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** "Terça, 1 de dezembro" */
export function dataPorExtenso(iso: string): string {
  const d = deISO(iso)
  const semana = d.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0]
  const resto = d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })
  return `${capitalizar(semana)}, ${resto}`
}

/** "segunda, 30 nov" */
export function dataCurta(iso: string): string {
  const d = deISO(iso)
  const semana = d.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0]
  const mes = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
  return `${semana}, ${d.getDate()} ${mes}`
}

/** Partes para o DayStrip: "Seg", "1", "dez". */
export function partesDoDia(iso: string) {
  const d = deISO(iso)
  return {
    semana: capitalizar(d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')),
    dia: String(d.getDate()),
    mes: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
  }
}
