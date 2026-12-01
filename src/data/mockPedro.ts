import type { Treino } from '../types'

/**
 * Mock de desenvolvimento: rotina do Pedro, primeiro usuário do app.
 * Usado como dados iniciais até a tela Meu treino permitir montar a própria rotina.
 * Carga vazia = não informada.
 */
export const USUARIO_MOCK = { nome: 'Pedro' }

export const TREINOS_MOCK: Treino[] = [
  {
    id: 'treino-a',
    letra: 'A',
    nome: 'Costas e bíceps',
    exercicios: [
      { id: 'a1', nome: 'Puxada barra reta', series: 4, reps: '12', carga: '70 kg' },
      { id: 'a2', nome: 'Puxada baixa com triângulo', series: 4, reps: '12', carga: '60 kg' },
      { id: 'a3', nome: 'Puxada fechada (invertida)', series: 4, reps: '12', carga: '60 kg' },
      { id: 'a4', nome: 'Rosca barra W na polia', series: 4, reps: '10', carga: '55 lbs' },
      { id: 'a5', nome: 'Rosca alternada com halter', series: 4, reps: '10', carga: '15 kg' },
    ],
  },
  {
    id: 'treino-b',
    letra: 'B',
    nome: 'Peito e tríceps',
    exercicios: [
      { id: 'b1', nome: 'Supino inclinado com halter', series: 4, reps: '12', carga: '22,5 kg' },
      { id: 'b2', nome: 'Supino reto com halter', series: 4, reps: '12', carga: '22,5 kg' },
      { id: 'b3', nome: 'Peck deck', series: 4, reps: '12', carga: '50 kg' },
      { id: 'b4', nome: 'Tríceps corda', series: 4, reps: '10', carga: '22,5 kg' },
      { id: 'b5', nome: 'Tríceps barra', series: 4, reps: '10', carga: '25 kg' },
    ],
  },
  {
    id: 'treino-c',
    letra: 'C',
    nome: 'Perna completo',
    exercicios: [
      { id: 'c1', nome: 'Cadeira extensora', series: 4, reps: '10', carga: '130 lbs' },
      { id: 'c2', nome: 'Leg press', series: 4, reps: '10', carga: '110 kg' },
      { id: 'c3', nome: 'Agachamento hack', series: 4, reps: '10', carga: '20 kg' },
      { id: 'c4', nome: 'Mesa flexora', series: 4, reps: '10', carga: '65 kg' },
      { id: 'c5', nome: 'Cadeira adutora', series: 5, reps: '10', carga: '53 kg' },
      { id: 'c6', nome: 'Cadeira abdutora', series: 5, reps: '10', carga: '53 kg' },
      { id: 'c7', nome: 'Stiff', series: 4, reps: '10', carga: '12,5 kg' },
    ],
  },
  {
    id: 'treino-d',
    letra: 'D',
    nome: 'Ombro, bíceps e tríceps',
    exercicios: [
      { id: 'd1', nome: 'Desenvolvimento com halter', series: 4, reps: '10', carga: '16 kg' },
      { id: 'd2', nome: 'Elevação lateral', series: 5, reps: '10', carga: '12 kg' },
      { id: 'd3', nome: 'Peck deck reverso', series: 5, reps: '10', carga: '' },
      { id: 'd4', nome: 'Posterior de ombro na polia média', series: 4, reps: '10', carga: '' },
      { id: 'd5', nome: 'Rosca direta com barra W', series: 4, reps: '10', carga: '10 kg', catalogoId: 'rosca-direta' },
      { id: 'd6', nome: 'Rosca martelo', series: 4, reps: '10', carga: '12 kg' },
      { id: 'd7', nome: 'Tríceps corda', series: 4, reps: '10', carga: '' },
      { id: 'd8', nome: 'Tríceps barra', series: 4, reps: '10', carga: '' },
    ],
  },
]
