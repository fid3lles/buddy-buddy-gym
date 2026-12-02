import { create } from 'zustand'

/**
 * Modo de edição da lista de Meus treinos (botão principal aberto). Fica fora do armazenamento do aparelho, mas
 * sobrevive à ida para a criação de um treino: desistir da criação volta à lista no mesmo estado.
 */
type EdicaoLista = {
  aberto: boolean
  /** Ordem de trabalho (ids). Treinos que saíram dela estão marcados para exclusão. */
  trabalho: string[]
  abrir: (ids: string[]) => void
  definir: (ids: string[]) => void
  fechar: () => void
}

export const useEdicaoLista = create<EdicaoLista>()((set) => ({
  aberto: false,
  trabalho: [],
  abrir: (ids) => set({ aberto: true, trabalho: ids }),
  definir: (ids) => set({ trabalho: ids }),
  fechar: () => set({ aberto: false, trabalho: [] }),
}))

/** Resumo das modificações pendentes em relação à lista salva. */
export function resumoPendencias(salvos: string[], trabalho: string[]) {
  const excluidos = salvos.filter((id) => !trabalho.includes(id)).length
  const mantidos = salvos.filter((id) => trabalho.includes(id))
  const reordenado = mantidos.length !== trabalho.length || mantidos.some((id, i) => id !== trabalho[i])
  const partes: string[] = []
  if (excluidos) partes.push(`${excluidos} ${excluidos > 1 ? 'treinos excluídos' : 'treino excluído'}`)
  if (reordenado) partes.push('ordem alterada')
  return { excluidos, reordenado, total: excluidos + (reordenado ? 1 : 0), texto: partes.join(' e ') }
}
