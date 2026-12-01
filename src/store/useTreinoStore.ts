import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TREINOS_EXEMPLO } from '../data/treinosExemplo'
import { novoId } from '../lib/id'
import { podeReporHoje, sessaoAtiva, treinoPlanejado } from '../lib/rotacao'
import type { Sessao, Treino } from '../types'

type TreinoState = {
  treinos: Treino[]
  /** Ordem da rotação (ids dos treinos). */
  ordem: string[]
  /** Posição do próximo treino na rotação. */
  ponteiro: number
  sessoes: Sessao[]

  /** Marca/desmarca uma série. Inicia a sessão do dia na primeira marcação. */
  alternarSerie: (data: string, exercicioId: string, serie: number) => void
  /** Troca o treino do dia; o treino planejado fica marcado como pulado. */
  trocarTreino: (data: string, treinoId: string) => void
  /** Repõe um treino pulado como treino do dia. */
  reporTreino: (data: string, sessaoPuladaId: string) => void
}

const avancar = (ponteiro: number, ordem: string[]) => (ordem.length ? (ponteiro + 1) % ordem.length : 0)

export const useTreinoStore = create<TreinoState>()(
  persist(
    (set, get) => ({
      treinos: TREINOS_EXEMPLO,
      ordem: TREINOS_EXEMPLO.map((t) => t.id),
      ponteiro: 0,
      sessoes: [],

      alternarSerie: (data, exercicioId, serie) => {
        const { sessoes, ordem, ponteiro, treinos } = get()
        let ativa = sessaoAtiva(sessoes, data)
        let novoPonteiro = ponteiro
        let lista = sessoes

        if (!ativa) {
          const treinoId = treinoPlanejado(ordem, ponteiro)
          if (!treinoId) return
          ativa = { id: novoId(), data, treinoId, origem: 'rotacao', pulado: false, checks: {} }
          lista = [...sessoes, ativa]
          novoPonteiro = avancar(ponteiro, ordem)
        }

        const treino = treinos.find((t) => t.id === ativa.treinoId)
        const ex = treino?.exercicios.find((e) => e.id === exercicioId)
        if (!ex) return

        const atuais = ativa.checks[exercicioId] ?? Array.from({ length: ex.series }, () => false)
        const proximos = Array.from({ length: ex.series }, (_, i) => (i === serie ? !atuais[i] : !!atuais[i]))
        const atualizada: Sessao = { ...ativa, checks: { ...ativa.checks, [exercicioId]: proximos } }

        set({ sessoes: lista.map((s) => (s.id === atualizada.id ? atualizada : s)), ponteiro: novoPonteiro })
      },

      trocarTreino: (data, treinoId) => {
        const { sessoes, ordem, ponteiro } = get()
        const ativa = sessaoAtiva(sessoes, data)
        if (ativa?.treinoId === treinoId) return

        let lista = sessoes
        let novoPonteiro = ponteiro

        if (ativa) {
          if (ativa.origem === 'reposicao') {
            // Desfaz a reposição: o treino original volta a ficar pulado e disponível.
            lista = lista
              .filter((s) => s.id !== ativa.id)
              .map((s) => (s.repostaEm === data && s.treinoId === ativa.treinoId ? { ...s, repostaEm: undefined } : s))
          } else if (ativa.origem === 'troca') {
            // Já era uma troca: só descarta, nada novo fica pulado.
            lista = lista.filter((s) => s.id !== ativa.id)
          } else {
            lista = lista.map((s) => (s.id === ativa.id ? { ...s, pulado: true, checks: {} } : s))
          }
        } else {
          const planejado = treinoPlanejado(ordem, ponteiro)
          if (planejado && planejado !== treinoId) {
            lista = [...lista, { id: novoId(), data, treinoId: planejado, origem: 'rotacao', pulado: true, checks: {} }]
            novoPonteiro = avancar(ponteiro, ordem)
          }
        }

        // Voltando ao treino planejado que foi pulado hoje: ele deixa de ser pulado.
        const puladoHoje = lista.find(
          (s) => s.data === data && s.pulado && !s.repostaEm && s.origem === 'rotacao' && s.treinoId === treinoId,
        )
        if (puladoHoje) {
          lista = lista.map((s) => (s.id === puladoHoje.id ? { ...s, pulado: false } : s))
        } else {
          lista = [...lista, { id: novoId(), data, treinoId, origem: 'troca', pulado: false, checks: {} }]
        }
        set({ sessoes: lista, ponteiro: novoPonteiro })
      },

      reporTreino: (data, sessaoPuladaId) => {
        const { sessoes, ordem, ponteiro } = get()
        const ativa = sessaoAtiva(sessoes, data)
        if (!podeReporHoje(ativa)) return
        const pulada = sessoes.find((s) => s.id === sessaoPuladaId && s.pulado && !s.repostaEm)
        if (!pulada) return

        let lista = sessoes
        let novoPonteiro = ponteiro
        if (ativa) {
          // Treino do dia ainda sem séries: dá lugar à reposição.
          lista = lista.filter((s) => s.id !== ativa.id)
          // Se veio da rotação, ele volta a ser o próximo da fila.
          if (ativa.origem === 'rotacao' && ordem.length) novoPonteiro = (ponteiro - 1 + ordem.length) % ordem.length
        }

        set({
          ponteiro: novoPonteiro,
          sessoes: [
            ...lista.map((s) => (s.id === pulada.id ? { ...s, repostaEm: data } : s)),
            { id: novoId(), data, treinoId: pulada.treinoId, origem: 'reposicao', pulado: false, checks: {} },
          ],
        })
      },
    }),
    {
      name: 'buddy-buddy-gym',
      version: 1,
      partialize: ({ treinos, ordem, ponteiro, sessoes }) => ({ treinos, ordem, ponteiro, sessoes }),
    },
  ),
)
