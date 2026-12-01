import type { Sessao, StatusVisual, Treino } from '../types'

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

export function contarSeries(treino: Treino, sessao?: Sessao) {
  let total = 0
  let feitas = 0
  let exerciciosFeitos = 0
  for (const ex of treino.exercicios) {
    const checks = sessao?.checks[ex.id] ?? []
    const n = checks.filter(Boolean).length
    total += ex.series
    feitas += Math.min(n, ex.series)
    if (n >= ex.series) exerciciosFeitos++
  }
  return { total, feitas, exerciciosFeitos }
}

export function sessaoConcluida(treino: Treino | undefined, sessao: Sessao): boolean {
  if (!treino || sessao.pulado) return false
  const { total, feitas } = contarSeries(treino, sessao)
  return total > 0 && feitas >= total
}

export function statusDaSessao(treino: Treino | undefined, sessao: Sessao): StatusVisual {
  if (sessao.pulado) return sessao.repostaEm ? 'restored' : 'skipped'
  return sessaoConcluida(treino, sessao) ? 'done' : 'pending'
}

/** Duração estimada: ~2,5 min por série, arredondada para 5 min. */
export function duracaoEstimada(treino: Treino): number {
  const series = treino.exercicios.reduce((s, e) => s + e.series, 0)
  return Math.max(5, Math.round((series * 2.5) / 5) * 5)
}

/** Um treino pulado pode ser reposto enquanto o treino do dia não tem séries marcadas (e não é outra reposição). */
export function podeReporHoje(ativa?: Sessao): boolean {
  if (!ativa) return true
  if (ativa.origem === 'reposicao') return false
  return !Object.values(ativa.checks).some((c) => c.some(Boolean))
}
