import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * Renderiza no <body>, fora do conteúdo da tela. Popups, diálogos e avisos usam isto para ficar sempre
 * por cima do menu inferior, mesmo quando a tela cria a própria camada de empilhamento (ex.: brilho do Painel).
 */
export function Portal({ children }: { children: ReactNode }) {
  return createPortal(children, document.body)
}
