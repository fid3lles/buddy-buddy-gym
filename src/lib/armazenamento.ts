import { del, get, set } from 'idb-keyval'
import type { PersistStorage, StorageValue } from 'zustand/middleware'

/** Chave dos dados do app (no IndexedDB e, antes da migração, no localStorage). */
export const CHAVE_DADOS = 'buddy-buddy-gym'
/** Cópia só do tema no localStorage, lida de forma síncrona no index.html para o tema certo aparecer antes do app carregar. */
export const CHAVE_TEMA = 'buddy-buddy-gym-tema'
/** Marca que os dados do localStorage já foram copiados para o IndexedDB (a cópia acontece uma vez só). */
const CHAVE_MIGRADO = 'buddy-buddy-gym-migrado-idb'

const lerLocal = (chave: string) => {
  try {
    return localStorage.getItem(chave)
  } catch {
    return null
  }
}
const gravarLocal = (chave: string, valor: string) => {
  try {
    localStorage.setItem(chave, valor)
  } catch {
    // Sem localStorage (modo privado restrito): só o tema deixa de ser lembrado antes do carregamento.
  }
}

/**
 * Armazenamento do Zustand no IndexedDB do aparelho (mais robusto que o localStorage dentro do WebView do app nativo,
 * e com espaço para o histórico e a foto de perfil). Os dados são guardados como objeto, sem virar texto.
 *
 * Na primeira leitura, quem ainda tem dados no localStorage (versões anteriores do app) tem tudo copiado para o
 * IndexedDB. O localStorage não é apagado.
 */
export function armazenamentoIndexedDB<S>(): PersistStorage<S> {
  return {
    async getItem(nome) {
      const salvo = await get<StorageValue<S>>(nome)
      if (salvo !== undefined) return salvo
      if (lerLocal(CHAVE_MIGRADO)) return null
      const antigo = lerLocal(nome)
      gravarLocal(CHAVE_MIGRADO, '1')
      if (!antigo) return null
      try {
        const valor = JSON.parse(antigo) as StorageValue<S>
        await set(nome, valor)
        return valor
      } catch {
        return null
      }
    },
    async setItem(nome, valor) {
      await set(nome, valor)
      const tema = (valor.state as { tema?: unknown } | undefined)?.tema
      if (typeof tema === 'string') gravarLocal(CHAVE_TEMA, tema)
    },
    async removeItem(nome) {
      await del(nome)
    },
  }
}
