import { CalendarX, DatabaseBackup, ListRestart, Wrench } from 'lucide-react'
import { useState } from 'react'
import { hojeISO } from '../lib/datas'
import { sessaoAtiva, statusDaSessao } from '../lib/rotacao'
import { useTreinoStore } from '../store/useTreinoStore'
import { Button, SectionHeader, StatusBadge } from './ui'

type Acao = 'hoje' | 'treinos' | 'mock'

/** Ferramentas de teste. Só aparece em desenvolvimento e na versão de testes publicada. */
export function DevTools() {
  const [hoje] = useState(hojeISO)
  const sessoes = useTreinoStore((s) => s.sessoes)
  const treinos = useTreinoStore((s) => s.treinos)
  const devLimparHoje = useTreinoStore((s) => s.devLimparHoje)
  const devResetarTreinos = useTreinoStore((s) => s.devResetarTreinos)
  const devRestaurarMock = useTreinoStore((s) => s.devRestaurarMock)

  const [confirmando, setConfirmando] = useState<Acao | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const deHoje = sessoes.filter((s) => s.data === hoje)
  const ativa = sessaoAtiva(sessoes, hoje)
  const treinoHoje = ativa && treinos.find((t) => t.id === ativa.treinoId)

  const executar = (acao: Acao) => {
    if (confirmando !== acao) {
      setConfirmando(acao)
      setAviso(null)
      return
    }
    if (acao === 'hoje') {
      devLimparHoje(hoje)
      setAviso('Registros de hoje apagados. A rotação voltou para o treino do início do dia.')
    } else if (acao === 'treinos') {
      devResetarTreinos()
      setAviso('Treinos resetados para a rotina do Pedro. Os registros foram mantidos.')
    } else {
      devRestaurarMock()
      setAviso('Dados restaurados para o mock do Pedro.')
    }
    setConfirmando(null)
  }

  return (
    <section className="bb-card flex flex-col gap-4 border-dashed p-4" aria-label="Ferramentas de desenvolvimento">
      <div className="flex items-start gap-3">
        <span className="bb-stat-ico flex-none">
          <Wrench size={16} aria-hidden />
        </span>
        <SectionHeader title="Desenvolvimento" subtitle="Só aparece na versão de testes. Use para testar o fluxo de treino de novo." />
      </div>

      <div className="flex flex-col gap-2 rounded-md bg-surface-200 p-3">
        <span className="text-label text-ink-muted">Hoje</span>
        {deHoje.length === 0 ? (
          <span className="text-body-sm text-ink-muted">Nada registrado hoje.</span>
        ) : (
          <div className="flex flex-col gap-2">
            {deHoje.map((s) => {
              const t = treinos.find((x) => x.id === s.treinoId)
              return (
                <div key={s.id} className="flex items-center justify-between gap-3">
                  <span className="text-body-sm truncate">{t ? `${t.letra} · ${t.nome}` : s.treinoId}</span>
                  <StatusBadge status={statusDaSessao(s)}>
                    {s.pulado || s.resultado ? undefined : 'Em andamento'}
                  </StatusBadge>
                </div>
              )
            })}
          </div>
        )}
        {treinoHoje && !ativa?.resultado && (
          <span className="text-caption text-ink-subtle">Treino do dia: {treinoHoje.letra}</span>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Button
          variant={confirmando === 'hoje' ? 'danger' : 'secondary'}
          block
          icon={CalendarX}
          disabled={deHoje.length === 0}
          onClick={() => executar('hoje')}
        >
          {confirmando === 'hoje' ? 'Toque de novo para confirmar' : 'Limpar treino de hoje'}
        </Button>
        <p className="text-body-sm text-ink-muted">
          Apaga o treino registrado hoje (completo, parcial ou em andamento), as trocas e as reposições do dia. A rotação volta ao
          treino que estava planejado.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          variant={confirmando === 'treinos' ? 'danger' : 'secondary'}
          block
          icon={ListRestart}
          onClick={() => executar('treinos')}
        >
          {confirmando === 'treinos' ? 'Toque de novo para confirmar' : 'Resetar treinos'}
        </Button>
        <p className="text-body-sm text-ink-muted">
          Volta Meus treinos para a rotina do Pedro (A a D), desfazendo treinos criados, excluídos e reordenados. Mantém os treinos
          registrados e os exercícios customizados.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          variant={confirmando === 'mock' ? 'danger' : 'secondary'}
          block
          icon={DatabaseBackup}
          onClick={() => executar('mock')}
        >
          {confirmando === 'mock' ? 'Toque de novo para confirmar' : 'Restaurar dados do mock'}
        </Button>
        <p className="text-body-sm text-ink-muted">Apaga todos os registros e volta para a rotina do Pedro, começando pelo treino A.</p>
      </div>

      {confirmando && (
        <Button variant="ghost" size="sm" onClick={() => setConfirmando(null)}>
          Cancelar
        </Button>
      )}
      {aviso && (
        <p role="status" className="text-body-sm text-brand-text">
          {aviso}
        </p>
      )}
    </section>
  )
}
