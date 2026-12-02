import type { ItemNaoCumprido, Sessao, StatusVisual, Treino } from '../types'

/** Sessão do dia que está valendo (não pulada). */
export function sessaoAtiva(sessoes: Sessao[], data: string): Sessao | undefined {
  for (let i = sessoes.length - 1; i >= 0; i--) {
    const s = sessoes[i]
    if (s.data === data && !s.pulado) return s
  }
  return undefined
}

export function treinoPlanejado(ordem: string[], ponteiro: number): string | undefined {
  if (ordem.length === 0) return undefined
  return ordem[((ponteiro % ordem.length) + ordem.length) % ordem.length]
}

export const feitasDe = (sessao: Sessao | undefined, exercicioId: string) => sessao?.feitas[exercicioId] ?? 0

export function contarSeries(treino: Treino, sessao?: Sessao) {
  let total = 0
  let feitas = 0
  let exerciciosFeitos = 0
  for (const ex of treino.exercicios) {
    const n = Math.min(feitasDe(sessao, ex.id), ex.series)
    total += ex.series
    feitas += n
    if (n >= ex.series) exerciciosFeitos++
  }
  return { total, feitas, exerciciosFeitos }
}

export const temProgresso = (sessao?: Sessao) => !!sessao && Object.values(sessao.feitas).some((n) => n > 0)

/**
 * Treino iniciado: o usuário tocou em "Começar treino". Sessões salvas antes dessa regra contam como iniciadas
 * se já têm séries registradas. Desfazer séries não "desinicia" o treino.
 */
export const foiIniciado = (sessao?: Sessao) => !!sessao && (!!sessao.iniciado || temProgresso(sessao))

/** Sessão de hoje em andamento: iniciada e ainda não finalizada. */
export function sessaoEmAndamento(sessoes: Sessao[], hoje: string): Sessao | undefined {
  const ativa = sessaoAtiva(sessoes, hoje)
  return ativa && !ativa.resultado && foiIniciado(ativa) ? ativa : undefined
}

/** Ordem de execução: a salva na sessão, sem ids que sumiram e com exercícios novos no fim. */
export function ordemDeExecucao(treino: Treino, sessao?: Sessao): string[] {
  const ids = treino.exercicios.map((e) => e.id)
  const salva = (sessao?.ordem ?? []).filter((id) => ids.includes(id))
  return [...salva, ...ids.filter((id) => !salva.includes(id))]
}

/** O que ficou faltando, na ordem em que o usuário estava fazendo os exercícios. */
export function itensNaoCumpridos(treino: Treino, sessao: Sessao): ItemNaoCumprido[] {
  const porId = new Map(treino.exercicios.map((e) => [e.id, e]))
  return ordemDeExecucao(treino, sessao)
    .map((id) => porId.get(id)!)
    .filter((e) => feitasDe(sessao, e.id) < e.series)
    .map((e) => ({ exercicioId: e.id, nome: e.nome, feitas: feitasDe(sessao, e.id), series: e.series }))
}

export function statusDaSessao(sessao: Sessao): StatusVisual {
  if (sessao.pulado) return sessao.repostaEm ? 'restored' : 'skipped'
  if (sessao.resultado === 'completo') return 'complete'
  if (sessao.resultado === 'parcial') return 'partial'
  return 'pending'
}

/** Um treino pulado pode ser reposto enquanto o treino de hoje não foi iniciado (e não é outra reposição). */
export function podeReporHoje(ativa?: Sessao): boolean {
  if (!ativa) return true
  if (ativa.origem === 'reposicao' || ativa.resultado) return false
  return !foiIniciado(ativa)
}

/** Duração estimada: ~2,5 min por série, arredondada para 5 min. */
export function duracaoEstimada(treino: Treino): number {
  const series = treino.exercicios.reduce((s, e) => s + e.series, 0)
  return Math.max(5, Math.round((series * 2.5) / 5) * 5)
}

/** O treino está em andamento hoje (iniciado e ainda não finalizado): não pode ser editado nem excluído. */
export function emAndamentoHoje(sessoes: Sessao[], treinoId: string, hoje: string): boolean {
  return sessaoEmAndamento(sessoes, hoje)?.treinoId === treinoId
}
