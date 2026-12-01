import type { Treino } from '../types'

/** Rotina de exemplo usada até a tela Meu treino permitir montar a própria. */
export const TREINOS_EXEMPLO: Treino[] = [
  {
    id: 'treino-a',
    letra: 'A',
    nome: 'Peito e tríceps',
    exercicios: [
      { id: 'a1', nome: 'Supino reto', series: 4, reps: '10–12', carga: '40 kg', catalogoId: 'supino-reto' },
      { id: 'a2', nome: 'Supino inclinado com halteres', series: 3, reps: '10–12', carga: '18 kg' },
      { id: 'a3', nome: 'Crucifixo na máquina', series: 3, reps: '12', carga: '35 kg' },
      { id: 'a4', nome: 'Tríceps corda', series: 3, reps: '15', carga: '25 kg' },
      { id: 'a5', nome: 'Tríceps francês', series: 3, reps: '12', carga: '12 kg' },
    ],
  },
  {
    id: 'treino-b',
    letra: 'B',
    nome: 'Costas e bíceps',
    exercicios: [
      { id: 'b1', nome: 'Puxada frontal', series: 4, reps: '10–12', carga: '50 kg' },
      { id: 'b2', nome: 'Remada curvada', series: 4, reps: '10', carga: '40 kg' },
      { id: 'b3', nome: 'Remada baixa', series: 3, reps: '12', carga: '45 kg' },
      { id: 'b4', nome: 'Rosca direta', series: 3, reps: '10–12', carga: '14 kg', catalogoId: 'rosca-direta' },
      { id: 'b5', nome: 'Rosca martelo', series: 3, reps: '12', carga: '12 kg' },
    ],
  },
  {
    id: 'treino-c',
    letra: 'C',
    nome: 'Pernas',
    exercicios: [
      { id: 'c1', nome: 'Agachamento livre', series: 4, reps: '8–10', carga: '60 kg', catalogoId: 'agachamento-livre' },
      { id: 'c2', nome: 'Leg press', series: 4, reps: '12', carga: '160 kg' },
      { id: 'c3', nome: 'Cadeira extensora', series: 3, reps: '12', carga: '40 kg' },
      { id: 'c4', nome: 'Mesa flexora', series: 3, reps: '12', carga: '35 kg' },
      { id: 'c5', nome: 'Panturrilha em pé', series: 4, reps: '15', carga: '50 kg' },
    ],
  },
]
