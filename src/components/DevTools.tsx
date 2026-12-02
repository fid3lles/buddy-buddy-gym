import { CalendarX, Code2, DatabaseBackup, ListRestart, PlayCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { hojeISO } from '../lib/datas'
import { useTreinoStore } from '../store/useTreinoStore'
import { SettingsRow } from './ui'

type Acao = 'hoje' | 'treinos' | 'onboarding' | 'mock'

/**
 * Ferramentas de teste, como linhas de Ajustes. Toque uma vez para armar (a linha avisa "Toque de novo para confirmar")
 * e de novo, em até 5 segundos, para executar. Só aparece em desenvolvimento e na versão de testes publicada.
 */
export function DevTools({ onAviso }: { onAviso: (texto: string) => void }) {
  const navigate = useNavigate()
  const devLimparHoje = useTreinoStore((s) => s.devLimparHoje)
  const devResetarTreinos = useTreinoStore((s) => s.devResetarTreinos)
  const devRestaurarMock = useTreinoStore((s) => s.devRestaurarMock)
  const devRefazerOnboarding = useTreinoStore((s) => s.devRefazerOnboarding)
  const [armada, setArmada] = useState<Acao | null>(null)

  // Sem o segundo toque em 5 segundos, a confirmação some e a linha volta ao normal.
  useEffect(() => {
    if (!armada) return
    const t = setTimeout(() => setArmada(null), 5000)
    return () => clearTimeout(t)
  }, [armada])

  const executar = (acao: Acao) => {
    if (armada !== acao) return setArmada(acao)
    setArmada(null)
    if (acao === 'hoje') {
      devLimparHoje(hojeISO())
      onAviso('Treino de hoje limpo')
    } else if (acao === 'treinos') {
      devResetarTreinos()
      onAviso('Treinos resetados')
    } else if (acao === 'mock') {
      devRestaurarMock()
      onAviso('Dados do mock restaurados')
    } else {
      devRefazerOnboarding()
      navigate('/onboarding', { replace: true })
    }
  }

  const linha = (acao: Acao, icon: typeof CalendarX, title: string, subtitle: string, danger = false) => (
    <SettingsRow
      icon={icon}
      title={title}
      subtitle={armada === acao ? 'Toque de novo para confirmar' : subtitle}
      danger={danger}
      chevron={false}
      className={armada === acao ? 'is-confirm' : undefined}
      onClick={() => executar(acao)}
    />
  )

  return (
    <section className="pf-dev" aria-label="Ferramentas de desenvolvimento">
      <span className="pf-dev-tag">
        <Code2 size={14} aria-hidden />
        Desenvolvimento · só na versão de testes
      </span>
      {linha('hoje', CalendarX, 'Limpar treino de hoje', 'Apaga os registros do dia')}
      {linha('treinos', ListRestart, 'Resetar treinos', 'Volta para a rotina do Pedro')}
      {linha('onboarding', PlayCircle, 'Refazer onboarding', 'Abre o guia de primeiro acesso')}
      {linha('mock', DatabaseBackup, 'Restaurar dados do mock', 'Apaga tudo', true)}
    </section>
  )
}
