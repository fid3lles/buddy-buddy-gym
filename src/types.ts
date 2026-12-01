export type ExercicioNoTreino = {
  id: string
  nome: string
  series: number
  /** Ex.: "10–12" ou "12"; vazio quando não se aplica. */
  reps: string
  /** Ex.: "40 kg", "55 lbs"; vazio = não informada. */
  carga: string
  /** Presente quando o exercício vem do catálogo (com demonstração). */
  catalogoId?: string
}

export type Treino = {
  id: string
  /** Letra exibida na rotação (A, B, C…). */
  letra: string
  nome: string
  exercicios: ExercicioNoTreino[]
}

export type OrigemSessao = 'rotacao' | 'troca' | 'reposicao'

export type ResultadoSessao = 'completo' | 'parcial'

/** O que ficou faltando num treino encerrado como Parcial (base do histórico). */
export type ItemNaoCumprido = { exercicioId: string; nome: string; feitas: number; series: number }

/** Sessão de treino. Só o Acompanhamento de treino registra séries e encerra sessões. */
export type Sessao = {
  id: string
  /** Data local no formato AAAA-MM-DD. */
  data: string
  treinoId: string
  origem: OrigemSessao
  /** Treino planejado que não foi executado. */
  pulado: boolean
  /** Data em que o treino pulado foi reposto. */
  repostaEm?: string
  /** Séries realizadas por exercício (contador), indexadas pelo id do exercício no treino. */
  feitas: Record<string, number>
  /** Ordem em que o usuário está fazendo os exercícios (ids). */
  ordem: string[]
  /** Preenchido ao encerrar o treino. */
  resultado?: ResultadoSessao
  naoCumprido?: ItemNaoCumprido[]
}

export type StatusVisual = 'done' | 'pending' | 'skipped' | 'restored' | 'complete' | 'partial'
