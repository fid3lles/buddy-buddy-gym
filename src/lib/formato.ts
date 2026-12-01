export const textoCarga = (carga?: string) => carga || 'Carga não informada'
export const textoCargaMinusc = (carga?: string) => carga || 'carga não informada'

export const textoSeries = (feitas: number, series: number) =>
  feitas > 0 ? `${feitas} de ${series} séries` : `${series} ${series === 1 ? 'série' : 'séries'}`
