import type { ExercicioNoTreino, IconeTreino, Treino } from '../types'
import { idDoCatalogo } from './catalogo'
import { letraDaPosicao } from '../lib/letras'

/**
 * Mock de desenvolvimento: rotina do Pedro, primeiro usuário do app.
 * Os exercícios apontam para o banco de exercícios quando o nome existe nele. Carga vazia = não informada.
 */
export const USUARIO_MOCK = { nome: 'Pedro' }

const ex = (id: string, nome: string, series: number, reps: string, carga: string): ExercicioNoTreino => ({
  id,
  nome,
  series,
  reps,
  carga,
  catalogoId: idDoCatalogo(nome),
})

const treino = (id: string, nome: string, icone: IconeTreino, exercicios: ExercicioNoTreino[]) => ({ id, nome, icone, exercicios })

export const TREINOS_MOCK: Treino[] = [
  treino('treino-a', 'Costas e bíceps', 'dumbbell', [
    ex('a1', 'Puxada barra reta', 4, '12', '70 kg'),
    ex('a2', 'Puxada baixa com triângulo', 4, '12', '60 kg'),
    ex('a3', 'Puxada fechada (invertida)', 4, '12', '60 kg'),
    ex('a4', 'Rosca barra W na polia', 4, '10', '55 lbs'),
    ex('a5', 'Rosca alternada com halter', 4, '10', '15 kg'),
  ]),
  treino('treino-b', 'Peito e tríceps', 'shirt', [
    ex('b1', 'Supino inclinado com halter', 4, '12', '22,5 kg'),
    ex('b2', 'Supino reto com halter', 4, '12', '22,5 kg'),
    ex('b3', 'Peck deck', 4, '12', '50 kg'),
    ex('b4', 'Tríceps corda', 4, '10', '22,5 kg'),
    ex('b5', 'Tríceps barra', 4, '10', '25 kg'),
  ]),
  treino('treino-c', 'Perna completo', 'footprints', [
    ex('c1', 'Cadeira extensora', 4, '10', '130 lbs'),
    ex('c2', 'Leg press', 4, '10', '110 kg'),
    ex('c3', 'Agachamento hack', 4, '10', '20 kg'),
    ex('c4', 'Mesa flexora', 4, '10', '65 kg'),
    ex('c5', 'Cadeira adutora', 5, '10', '53 kg'),
    ex('c6', 'Cadeira abdutora', 5, '10', '53 kg'),
    ex('c7', 'Stiff', 4, '10', '12,5 kg'),
  ]),
  treino('treino-d', 'Ombro, bíceps e tríceps', 'biceps', [
    ex('d1', 'Desenvolvimento com halter', 4, '10', '16 kg'),
    ex('d2', 'Elevação lateral', 5, '10', '12 kg'),
    ex('d3', 'Peck deck reverso', 5, '10', ''),
    ex('d4', 'Posterior de ombro na polia média', 4, '10', ''),
    ex('d5', 'Rosca direta com barra W', 4, '10', '10 kg'),
    ex('d6', 'Rosca martelo', 4, '10', '12 kg'),
    ex('d7', 'Tríceps corda', 4, '10', ''),
    ex('d8', 'Tríceps barra', 4, '10', ''),
  ]),
].map((t, i) => ({ ...t, letra: letraDaPosicao(i) }))
