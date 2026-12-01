export type ExercicioNoTreino = {
  id: string
  nome: string
  series: number
  /** Ex.: "10–12" ou "12"; vazio quando não se aplica. */
  reps: string
  /** Ex.: "40 kg" ou "até a falha". */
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
  /** Checks por série, indexados pelo id do exercício no treino. */
  checks: Record<string, boolean[]>
}

export type StatusVisual = 'done' | 'pending' | 'skipped' | 'restored'
