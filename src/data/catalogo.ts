import { normalizar } from '../lib/busca'
import type { ExercicioCatalogo, ExercicioNoTreino } from '../types'
import { EXERCICIOS_GIFDOTREINO } from './exerciciosGifdotreino'

/** Banco de exercícios padrão do app (963 exercícios do gifdotreino.com). */
export const CATALOGO: ExercicioCatalogo[] = EXERCICIOS_GIFDOTREINO

const porId = new Map(CATALOGO.map((e) => [e.id, e]))
const porNome = new Map(CATALOGO.map((e) => [normalizar(e.nome), e.id]))

export const exercicioDoCatalogo = (id?: number) => (id == null ? undefined : porId.get(id))

/**
 * Nomes usados nos treinos que não são iguais aos do banco → nome do exercício no banco.
 * Hoje cobre a rotina do Pedro (mock), que usa os nomes do dia a dia da academia.
 */
const APELIDOS: Record<string, string> = {
  'Puxada barra reta': 'Puxada alta',
  'Puxada baixa com triângulo': 'Remada sentado com cabo pegada fechada',
  'Puxada fechada (invertida)': 'Puxada alta invertida',
  'Rosca barra W na polia': 'Rosca no cabo',
  'Rosca alternada com halter': 'Rosca alternada com halteres sentado',
  'Supino inclinado com halter': 'Supino inclinado com halteres',
  'Supino reto com halter': 'Supino com halteres',
  'Peck deck': 'Voador no pec deck',
  'Tríceps corda': 'Tríceps pulley corda',
  'Tríceps barra': 'Tríceps pulley barra',
  'Agachamento hack': 'Agachamento na máquina hack',
  'Cadeira adutora': 'Máquina de adução de quadril',
  'Cadeira abdutora': 'Máquina de abdução de quadril',
  Stiff: 'Stiff com halter',
  'Desenvolvimento com halter': 'Desenvolvimento de ombro no banco com halteres',
  'Elevação lateral': 'Elevação lateral de braços com halteres',
  'Peck deck reverso': 'Voador na máquina para deltoides posteriores',
  'Posterior de ombro na polia média': 'Voador para deltoides posterior com cabo',
}
const porApelido = new Map(Object.entries(APELIDOS).map(([apelido, nome]) => [normalizar(apelido), porNome.get(normalizar(nome))]))

/** Id do exercício do catálogo pelo nome ou apelido (sem acentos/maiúsculas); undefined se não existir. */
export const idDoCatalogo = (nome: string) => {
  const n = normalizar(nome)
  return porNome.get(n) ?? porApelido.get(n)
}

/** URL de um arquivo de mídia em public/, respeitando o caminho do site (ex.: GitHub Pages). */
export const urlMidia = (caminho?: string) => (caminho ? `${import.meta.env.BASE_URL}${caminho}` : undefined)

type ExercicioRef = Pick<ExercicioNoTreino, 'catalogoId' | 'customizadoId' | 'nome'>

/**
 * Exercício do catálogo ligado a um exercício do treino (customizados não têm). Também liga pelo nome ou apelido
 * quando não há id (ex.: treinos salvos antes do banco ter mídia). Confere o nome junto com o id: se o catálogo for
 * regenerado e os ids mudarem, um treino salvo antes continua apontando para o exercício certo (busca pelo nome).
 */
export function catalogoDoExercicio(ex?: ExercicioRef) {
  if (!ex || ex.customizadoId) return undefined
  const c = exercicioDoCatalogo(ex.catalogoId)
  const peloNome = idDoCatalogo(ex.nome)
  if (c && (peloNome === c.id || normalizar(c.nome) === normalizar(ex.nome))) return c
  return exercicioDoCatalogo(peloNome)
}

/** Mídia de demonstração de um exercício do treino (vazia para customizados). */
export function midiaDoExercicio(ex?: ExercicioRef) {
  const c = catalogoDoExercicio(ex)
  return { doCatalogo: !!c, video: urlMidia(c?.video), miniatura: urlMidia(c?.miniatura) }
}

/** Grupos musculares para os exercícios customizados. */
export const GRUPOS_MUSCULARES = [
  'Peito',
  'Costas',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Antebraço',
  'Pernas',
  'Glúteos',
  'Panturrilha',
  'Abdômen',
  'Corpo todo',
  'Cardio',
]
