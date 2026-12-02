import type { ExercicioCatalogo } from '../types'

/**
 * Banco de exercícios padrão do app.
 *
 * PROVISÓRIO: lista inicial montada à mão (nomes do design system + exercícios da rotina do Pedro),
 * no mesmo formato que o dump do gifdotreino.com vai gerar: id numérico, nome normalizado, caminho do GIF,
 * tags de busca e grupo muscular (os três últimos vazios por enquanto). O dump substitui este arquivo.
 */
const NOMES = [
  // Peito
  'Supino reto com barra',
  'Supino reto com halter',
  'Supino inclinado com halter',
  'Crucifixo com halteres',
  'Crossover na polia alta',
  'Peck deck',
  // Costas
  'Puxada frontal na polia',
  'Puxada barra reta',
  'Puxada baixa com triângulo',
  'Puxada fechada (invertida)',
  'Remada curvada com barra',
  'Remada baixa no cabo',
  'Pulldown com corda',
  // Bíceps
  'Rosca direta com barra',
  'Rosca direta com barra W',
  'Rosca barra W na polia',
  'Rosca alternada com halter',
  'Rosca martelo',
  'Rosca scott na máquina',
  // Tríceps
  'Tríceps testa com barra',
  'Tríceps corda',
  'Tríceps barra',
  'Tríceps francês com halter',
  // Ombros
  'Desenvolvimento com halter',
  'Elevação lateral',
  'Elevação frontal com anilha',
  'Peck deck reverso',
  'Posterior de ombro na polia média',
  // Pernas
  'Agachamento livre com barra',
  'Agachamento hack',
  'Leg press',
  'Cadeira extensora',
  'Mesa flexora',
  'Cadeira adutora',
  'Cadeira abdutora',
  'Stiff',
  'Elevação pélvica',
  'Panturrilha em pé na máquina',
  // Core
  'Abdominal supra no solo',
  'Prancha isométrica',
]

export const CATALOGO: ExercicioCatalogo[] = NOMES.map((nome, i) => ({
  id: i + 1,
  nome,
  gif: undefined,
  tags: [],
  grupoMuscular: '',
}))

const porNome = new Map(CATALOGO.map((e) => [e.nome, e.id]))

/** Id do exercício do catálogo pelo nome exato (usado para montar o mock). */
export function idDoCatalogo(nome: string): number {
  const id = porNome.get(nome)
  if (id == null) throw new Error(`Exercício fora do catálogo: ${nome}`)
  return id
}

export const exercicioDoCatalogo = (id?: number) => (id == null ? undefined : CATALOGO.find((e) => e.id === id))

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
