import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TREINOS_MOCK, USUARIO_MOCK } from '../data/mockPedro'
import { novoId } from '../lib/id'
import { MAX_TREINOS, letraDaPosicao } from '../lib/letras'
import { itensNaoCumpridos, ordemDeExecucao, podeReporHoje, sessaoAtiva, temProgresso, treinoPlanejado } from '../lib/rotacao'
import type { ExercicioCustomizado, ExercicioNoTreino, IconeTreino, OrigemSessao, Sessao, Treino } from '../types'

type Usuario = { nome: string }

type Dados = {
  usuario: Usuario
  /** Treinos na ordem da rotação; a letra de cada um é a da sua posição. */
  treinos: Treino[]
  /** Ordem da rotação (ids dos treinos) — sempre igual à ordem de `treinos`. */
  ordem: string[]
  /** Posição do próximo treino na rotação. Avança quando o treino planejado é encerrado ou pulado. */
  ponteiro: number
  sessoes: Sessao[]
  /** Exercícios criados pelo usuário (sem demonstração); aparecem na busca. */
  exerciciosCustomizados: ExercicioCustomizado[]
}

export type NovoTreino = { nome: string; icone: IconeTreino; exercicios: Omit<ExercicioNoTreino, 'id'>[] }

/** O que é preciso para desfazer uma exclusão de treino. */
export type ExclusaoTreino = { treino: Treino; indice: number; sessoesRemovidas: Sessao[]; ponteiro: number }

type TreinoState = Dados & {
  /** Abre (se ainda não existe) a sessão de hoje com o treino do dia. Usado ao entrar em Treinar. */
  iniciarSessao: (data: string) => void
  /** Define quantas séries do exercício já foram feitas. */
  definirSeries: (data: string, exercicioId: string, feitas: number) => void
  /** Salva a nova ordem dos exercícios do treino de hoje. */
  reordenar: (data: string, ordem: string[]) => void
  /** Encerra o treino de hoje: Completo se todas as séries foram feitas, senão Parcial. */
  encerrarTreino: (data: string) => void
  /** Troca o treino do dia; o treino planejado fica marcado como pulado. */
  trocarTreino: (data: string, treinoId: string) => void
  /** Repõe um treino pulado como treino do dia. */
  reporTreino: (data: string, sessaoPuladaId: string) => void
  /** Fecha sessões de dias anteriores que ficaram abertas. */
  normalizar: (hoje: string) => void

  /** Cria um treino no fim da rotação (limite de 7). Devolve o id, ou undefined se não couber. */
  adicionarTreino: (novo: NovoTreino) => string | undefined
  /** Aplica uma nova ordem de treinos (ids). As letras seguem a posição; o próximo da rotação não muda. */
  reordenarTreinos: (ids: string[]) => void
  /** Exclui um treino e devolve o necessário para desfazer. */
  excluirTreino: (id: string) => ExclusaoTreino | undefined
  /** Desfaz uma exclusão: o treino volta para a mesma posição. */
  desfazerExclusao: (exclusao: ExclusaoTreino) => void
  /** Cria um exercício customizado (nome + grupo muscular). */
  criarExercicioCustomizado: (nome: string, grupoMuscular: string) => ExercicioCustomizado

  /** [Dev] Apaga tudo o que foi registrado hoje e devolve a rotação ao ponto do início do dia. */
  devLimparHoje: (hoje: string) => void
  /** [Dev] Volta os treinos (Meus treinos) para a rotina do mock; mantém registros e exercícios customizados. */
  devResetarTreinos: () => void
  /** [Dev] Volta todos os dados ao mock inicial. */
  devRestaurarMock: () => void
}

/** Recalcula as letras pela posição e mantém `ordem` em sincronia com a lista. */
const comTreinos = (treinos: Treino[]) => {
  const lista = treinos.map((t, i) => (t.letra === letraDaPosicao(i) ? t : { ...t, letra: letraDaPosicao(i) }))
  return { treinos: lista, ordem: lista.map((t) => t.id) }
}

/** Posição do treino `id` na nova lista; se ele saiu, o que ficou no lugar dele. */
function ponteiroPara(id: string | undefined, indiceAntigo: number, novaOrdem: string[]) {
  if (!novaOrdem.length) return 0
  const i = id ? novaOrdem.indexOf(id) : -1
  return i >= 0 ? i : indiceAntigo % novaOrdem.length
}

const dadosIniciais = (): Dados => ({
  usuario: USUARIO_MOCK,
  ...comTreinos(TREINOS_MOCK),
  ponteiro: 0,
  sessoes: [],
  exerciciosCustomizados: [],
})

const avancar = (ponteiro: number, ordem: string[]) => (ordem.length ? (ponteiro + 1) % ordem.length : 0)
const voltar = (ponteiro: number, ordem: string[]) => (ordem.length ? (ponteiro - 1 + ordem.length) % ordem.length : 0)

function novaSessao(data: string, treino: Treino, origem: OrigemSessao, pulado = false): Sessao {
  return {
    id: novoId(),
    data,
    treinoId: treino.id,
    origem,
    pulado,
    feitas: {},
    ordem: treino.exercicios.map((e) => e.id),
  }
}

export const useTreinoStore = create<TreinoState>()(
  persist(
    (set, get) => {
      /** Atualiza a sessão ativa (não encerrada) de uma data. */
      const atualizarAtiva = (data: string, fn: (s: Sessao, treino: Treino) => Sessao) => {
        const { sessoes, treinos } = get()
        const ativa = sessaoAtiva(sessoes, data)
        const treino = ativa && treinos.find((t) => t.id === ativa.treinoId)
        if (!ativa || !treino || ativa.resultado) return
        const nova = fn(ativa, treino)
        set({ sessoes: sessoes.map((s) => (s.id === nova.id ? nova : s)) })
      }

      return {
        ...dadosIniciais(),

        iniciarSessao: (data) => {
          const { sessoes, ordem, ponteiro, treinos } = get()
          if (sessaoAtiva(sessoes, data)) return
          const treino = treinos.find((t) => t.id === treinoPlanejado(ordem, ponteiro))
          if (!treino) return
          set({ sessoes: [...sessoes, novaSessao(data, treino, 'rotacao')] })
        },

        definirSeries: (data, exercicioId, feitas) =>
          atualizarAtiva(data, (s, treino) => {
            const ex = treino.exercicios.find((e) => e.id === exercicioId)
            if (!ex) return s
            const n = Math.max(0, Math.min(ex.series, Math.round(feitas)))
            return { ...s, feitas: { ...s.feitas, [exercicioId]: n } }
          }),

        reordenar: (data, ordem) => atualizarAtiva(data, (s) => ({ ...s, ordem })),

        encerrarTreino: (data) => {
          const { sessoes, treinos, ordem, ponteiro } = get()
          const ativa = sessaoAtiva(sessoes, data)
          const treino = ativa && treinos.find((t) => t.id === ativa.treinoId)
          if (!ativa || !treino || ativa.resultado) return
          const faltou = itensNaoCumpridos(treino, ativa)
          const encerrada: Sessao = {
            ...ativa,
            ordem: ordemDeExecucao(treino, ativa),
            resultado: faltou.length ? 'parcial' : 'completo',
            naoCumprido: faltou,
          }
          set({
            sessoes: sessoes.map((s) => (s.id === encerrada.id ? encerrada : s)),
            // O treino planejado foi feito: a rotação segue para o próximo.
            ponteiro: ativa.origem === 'rotacao' ? avancar(ponteiro, ordem) : ponteiro,
          })
        },

        trocarTreino: (data, treinoId) => {
          const { sessoes, ordem, ponteiro, treinos } = get()
          const destino = treinos.find((t) => t.id === treinoId)
          const ativa = sessaoAtiva(sessoes, data)
          if (!destino || ativa?.resultado || ativa?.treinoId === treinoId) return

          let lista = sessoes
          let novoPonteiro = ponteiro

          if (ativa?.origem === 'reposicao') {
            // Desfaz a reposição: o treino original volta a ficar pulado e disponível.
            lista = lista
              .filter((s) => s.id !== ativa.id)
              .map((s) => (s.repostaEm === data && s.treinoId === ativa.treinoId ? { ...s, repostaEm: undefined } : s))
          } else if (ativa?.origem === 'troca') {
            // Já era uma troca: só descarta, nada novo fica pulado.
            lista = lista.filter((s) => s.id !== ativa.id)
          } else if (ativa) {
            // Treino planejado deixado de lado: fica pulado e a rotação continua.
            lista = lista.map((s) => (s.id === ativa.id ? { ...s, pulado: true, feitas: {} } : s))
            novoPonteiro = avancar(ponteiro, ordem)
          } else {
            const planejado = treinos.find((t) => t.id === treinoPlanejado(ordem, ponteiro))
            if (planejado && planejado.id !== treinoId) {
              lista = [...lista, novaSessao(data, planejado, 'rotacao', true)]
              novoPonteiro = avancar(ponteiro, ordem)
            }
          }

          // Voltando ao treino planejado que foi pulado hoje: ele deixa de ser pulado.
          const puladoHoje = lista.find(
            (s) => s.data === data && s.pulado && !s.repostaEm && s.origem === 'rotacao' && s.treinoId === treinoId,
          )
          if (puladoHoje) {
            lista = lista.map((s) => (s.id === puladoHoje.id ? { ...s, pulado: false } : s))
            novoPonteiro = voltar(novoPonteiro, ordem)
          } else {
            lista = [...lista, novaSessao(data, destino, 'troca')]
          }
          set({ sessoes: lista, ponteiro: novoPonteiro })
        },

        reporTreino: (data, sessaoPuladaId) => {
          const { sessoes, treinos } = get()
          const ativa = sessaoAtiva(sessoes, data)
          if (!podeReporHoje(ativa)) return
          const pulada = sessoes.find((s) => s.id === sessaoPuladaId && s.pulado && !s.repostaEm)
          const treino = pulada && treinos.find((t) => t.id === pulada.treinoId)
          if (!pulada || !treino) return
          // O treino de hoje ainda não começou: dá lugar à reposição (a rotação não anda).
          const lista = ativa ? sessoes.filter((s) => s.id !== ativa.id) : sessoes
          set({
            sessoes: [
              ...lista.map((s) => (s.id === pulada.id ? { ...s, repostaEm: data } : s)),
              novaSessao(data, treino, 'reposicao'),
            ],
          })
        },

        adicionarTreino: (novo) => {
          const { treinos } = get()
          if (treinos.length >= MAX_TREINOS || !novo.nome.trim() || !novo.exercicios.length) return undefined
          const treino: Treino = {
            id: novoId(),
            letra: letraDaPosicao(treinos.length),
            nome: novo.nome.trim(),
            icone: novo.icone,
            exercicios: novo.exercicios.map((e) => ({ ...e, id: novoId() })),
          }
          // Entra no fim da rotação: o próximo treino planejado continua o mesmo.
          set(comTreinos([...treinos, treino]))
          return treino.id
        },

        reordenarTreinos: (ids) => {
          const { treinos, ordem, ponteiro } = get()
          const porId = new Map(treinos.map((t) => [t.id, t]))
          if (ids.length !== treinos.length || ids.some((id) => !porId.has(id))) return
          const proximo = treinoPlanejado(ordem, ponteiro)
          const novos = comTreinos(ids.map((id) => porId.get(id)!))
          set({ ...novos, ponteiro: ponteiroPara(proximo, ponteiro, novos.ordem) })
        },

        excluirTreino: (id) => {
          const { treinos, ordem, ponteiro, sessoes } = get()
          const indice = treinos.findIndex((t) => t.id === id)
          if (indice < 0) return undefined
          // Sessões em aberto desse treino deixam de fazer sentido; o histórico encerrado ou pulado fica.
          const sessoesRemovidas = sessoes.filter((s) => s.treinoId === id && !s.pulado && !s.resultado)
          const proximo = treinoPlanejado(ordem, ponteiro)
          const novos = comTreinos(treinos.filter((t) => t.id !== id))
          set({
            ...novos,
            ponteiro: ponteiroPara(proximo === id ? undefined : proximo, ordem.indexOf(proximo ?? ''), novos.ordem),
            sessoes: sessoes.filter((s) => !sessoesRemovidas.includes(s)),
          })
          return { treino: treinos[indice], indice, sessoesRemovidas, ponteiro }
        },

        desfazerExclusao: ({ treino, indice, sessoesRemovidas, ponteiro }) => {
          const { treinos, sessoes } = get()
          if (treinos.some((t) => t.id === treino.id) || treinos.length >= MAX_TREINOS) return
          const lista = [...treinos]
          lista.splice(Math.min(indice, lista.length), 0, treino)
          const novos = comTreinos(lista)
          set({ ...novos, ponteiro: Math.min(ponteiro, novos.ordem.length - 1), sessoes: [...sessoes, ...sessoesRemovidas] })
        },

        criarExercicioCustomizado: (nome, grupoMuscular) => {
          const exercicio: ExercicioCustomizado = { id: novoId(), nome: nome.trim(), grupoMuscular }
          set({ exerciciosCustomizados: [...get().exerciciosCustomizados, exercicio] })
          return exercicio
        },

        devLimparHoje: (hoje) => {
          const { sessoes, ordem, ponteiro } = get()
          const deHoje = sessoes.filter((s) => s.data === hoje)
          // Cada treino planejado de hoje que foi encerrado ou pulado fez a rotação andar uma posição.
          const avancos = deHoje.filter((s) => s.origem === 'rotacao' && (s.resultado || s.pulado)).length
          let novoPonteiro = ponteiro
          for (let i = 0; i < avancos; i++) novoPonteiro = voltar(novoPonteiro, ordem)
          set({
            ponteiro: novoPonteiro,
            sessoes: sessoes
              .filter((s) => s.data !== hoje)
              // Reposições feitas hoje são desfeitas: o treino volta a ficar pulado e disponível.
              .map((s) => (s.repostaEm === hoje ? { ...s, repostaEm: undefined } : s)),
          })
        },

        devResetarTreinos: () => {
          const { ordem, ponteiro } = get()
          const proximo = treinoPlanejado(ordem, ponteiro)
          const novos = comTreinos(TREINOS_MOCK)
          // Se o próximo da rotação existe no mock, ele continua sendo o próximo; senão, a rotação recomeça no A.
          const i = proximo ? novos.ordem.indexOf(proximo) : -1
          set({ ...novos, ponteiro: i >= 0 ? i : 0 })
        },

        devRestaurarMock: () => set(dadosIniciais()),

        normalizar: (hoje) => {
          const { sessoes, treinos, ordem, ponteiro } = get()
          let novoPonteiro = ponteiro
          const lista: Sessao[] = []
          for (const s of sessoes) {
            const aberta = !s.pulado && !s.resultado && s.data < hoje
            if (!aberta) {
              lista.push(s)
              continue
            }
            const treino = treinos.find((t) => t.id === s.treinoId)
            if (!treino || !temProgresso(s)) continue // aberta e vazia: descarta
            const faltou = itensNaoCumpridos(treino, s)
            lista.push({ ...s, resultado: faltou.length ? 'parcial' : 'completo', naoCumprido: faltou })
            if (s.origem === 'rotacao') novoPonteiro = avancar(novoPonteiro, ordem)
          }
          if (lista.length !== sessoes.length || novoPonteiro !== ponteiro || lista.some((s, i) => s !== sessoes[i])) {
            set({ sessoes: lista, ponteiro: novoPonteiro })
          }
        },
      }
    },
    {
      name: 'buddy-buddy-gym',
      // v4: treinos com ícone e letra automática, banco de exercícios e exercícios customizados.
      // Versões anteriores são substituídas pelo mock.
      version: 4,
      migrate: () => dadosIniciais(),
      partialize: ({ usuario, treinos, ordem, ponteiro, sessoes, exerciciosCustomizados }) => ({
        usuario,
        treinos,
        ordem,
        ponteiro,
        sessoes,
        exerciciosCustomizados,
      }),
    },
  ),
)
