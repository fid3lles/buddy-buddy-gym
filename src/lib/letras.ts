/** Letras da rotação. A letra de um treino é sempre a da sua posição na lista. */
export const LETRAS = 'ABCDEFG'
export const MAX_TREINOS = LETRAS.length

export const letraDaPosicao = (i: number) => LETRAS[i] ?? '?'
