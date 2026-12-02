export type ExercicioNoTreino = {
  id: string
  nome: string
  series: number
  /** Ex.: "10–12" ou "12"; vazio quando não se aplica. */
  reps: string
  /** Ex.: "40 kg", "55 lbs"; vazio = não informada. */
  carga: string
  /** Id do exercício no banco padrão (catálogo), quando vem de lá. */
  catalogoId?: number
  /** Id do exercício customizado do usuário (sem demonstração), quando é um. */
  customizadoId?: string
}

/** Ícones disponíveis para um treino (conjunto fixo do app; ver lib/iconesTreino). */
export type IconeTreino = 'dumbbell' | 'biceps' | 'shirt' | 'footprints' | 'person' | 'activity' | 'zap' | 'heart'

export type Treino = {
  id: string
  /** Letra exibida na rotação (A–G). Automática: sempre recalculada pela posição do treino na lista. */
  letra: string
  nome: string
  icone: IconeTreino
  exercicios: ExercicioNoTreino[]
}

/** Exercício do banco padrão do app (vindo do gifdotreino.com). */
export type ExercicioCatalogo = {
  id: number
  nome: string
  /** Demonstração em MP4 (loop), relativa à pasta public/. Vazia quando o exercício não tem demonstração. */
  video?: string
  /** Miniatura em WebP, relativa à pasta public/. */
  miniatura?: string
  /** Tags de busca (vazias por enquanto). */
  tags: string[]
  /** Grupo muscular: a pasta do exercício no site de origem (ex.: Bíceps, Calistenia). */
  grupoMuscular: string
}

/** Exercício criado pelo usuário: sem demonstração. */
export type ExercicioCustomizado = { id: string; nome: string; grupoMuscular: string }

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
