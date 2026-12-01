/** Id único simples; crypto.randomUUID não existe fora de HTTPS (ex.: acesso pelo IP da rede no celular). */
export function novoId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
