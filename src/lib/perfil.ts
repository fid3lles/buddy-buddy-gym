import type { Perfil, Sexo } from '../types'
import { deISO } from './datas'

export const SEXOS: { id: Sexo; label: string }[] = [
  { id: 'masculino', label: 'Masculino' },
  { id: 'feminino', label: 'Feminino' },
  { id: 'nao-informar', label: 'Prefiro não informar' },
]

export const textoSexo = (s: Sexo) => (s === 'masculino' ? 'Masculino' : s === 'feminino' ? 'Feminino' : 'Não informado')

export const MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
]

/** Data em partes, como o DateField edita (texto: dia, mês 1–12, ano). */
export type DataPartes = { d: string; m: string; y: string }

export const partesVazias: DataPartes = { d: '', m: '', y: '' }

export function partesDeISO(iso?: string): DataPartes {
  if (!iso) return partesVazias
  const [y, m, d] = iso.split('-')
  return { d: String(Number(d)), m: String(Number(m)), y }
}

/** Idade completa em anos na data `hoje` (AAAA-MM-DD). */
export function idade(nascimentoISO: string, hojeISO: string): number {
  const n = deISO(nascimentoISO)
  const h = deISO(hojeISO)
  const fezAniversario = h.getMonth() > n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() >= n.getDate())
  return h.getFullYear() - n.getFullYear() - (fezAniversario ? 0 : 1)
}

export const IDADE_MINIMA = 13
const IDADE_MAXIMA = 100

/**
 * Valida a data de nascimento: incompleta (sem erro), inexistente, abaixo de 13 anos ou acima de 100.
 * Devolve a data ISO e a idade quando é válida.
 */
export function validarNascimento(p: DataPartes, hojeISO: string): { iso?: string; anos?: number; erro?: string } {
  const d = Number(p.d)
  const m = Number(p.m)
  if (!d || !m || p.y.length !== 4) return {}
  const y = Number(p.y)
  const data = new Date(y, m - 1, d)
  if (data.getFullYear() !== y || data.getMonth() !== m - 1 || data.getDate() !== d)
    return { erro: 'Essa data não existe. Confira o dia e o mês.' }
  const iso = `${p.y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  if (iso > hojeISO) return { erro: 'Essa data ainda não chegou. Confira o ano.' }
  const anos = idade(iso, hojeISO)
  if (anos < IDADE_MINIMA) return { erro: `É preciso ter pelo menos ${IDADE_MINIMA} anos.` }
  if (anos > IDADE_MAXIMA) return { erro: 'Confira o ano de nascimento.' }
  return { iso, anos }
}

/** "22 de março de 1998" */
export function nascimentoPorExtenso(iso: string): string {
  const { d, m, y } = partesDeISO(iso)
  return `${d} de ${MESES[Number(m) - 1].toLowerCase()} de ${y}`
}

/** Primeiro nome, para a saudação ("Gabriel Silva" → "Gabriel"). */
export const primeiroNome = (nome: string) => nome.trim().split(/\s+/)[0] ?? ''

/** Nome completo: nome e sobrenome. */
export const nomeCompleto = (p: Pick<Perfil, 'nome' | 'sobrenome'>) => [p.nome, p.sobrenome].filter(Boolean).join(' ')

export const textoPeso = (kg: number) => `${String(kg).replace('.', ',')} kg`

/** "Masculino · 28 anos · 178 cm · 76 kg" */
export function resumoPerfil(perfil: Perfil, hojeISO: string): string {
  return [textoSexo(perfil.sexo), `${idade(perfil.nascimento, hojeISO)} anos`, `${perfil.altura} cm`, textoPeso(perfil.peso)].join(' · ')
}
