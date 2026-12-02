import { ChevronLeft, MonitorSmartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ScrollRestoration, useNavigate } from 'react-router'
import { ThemePicker } from '../components/ui'
import { useTreinoStore } from '../store/useTreinoStore'

const consulta = () => window.matchMedia('(prefers-color-scheme: light)')

/** Aparência: escolha do tema (Escuro, Claro ou Seguir o sistema). Vale na hora, em todas as telas. */
export default function Aparencia() {
  const navigate = useNavigate()
  const tema = useTreinoStore((s) => s.tema)
  const definirTema = useTreinoStore((s) => s.definirTema)
  const [sistemaClaro, setSistemaClaro] = useState(() => consulta().matches)

  useEffect(() => {
    const mq = consulta()
    const mudar = () => setSistemaClaro(mq.matches)
    mq.addEventListener('change', mudar)
    return () => mq.removeEventListener('change', mudar)
  }, [])

  return (
    <div className="app-bg">
      <main className="pf">
        <header className="pf-head">
          <button type="button" className="bb-icon-btn" aria-label="Voltar" onClick={() => navigate('/configuracoes')}>
            <ChevronLeft size={20} aria-hidden />
          </button>
          <h1>Aparência</h1>
        </header>
        <div>
          <h2 className="pf-q" style={{ fontSize: 22, lineHeight: '28px' }}>
            Tema do app
          </h2>
          <p className="pf-help">A mudança vale na hora, em todas as telas.</p>
        </div>
        <ThemePicker value={tema} onChange={definirTema} />
        {tema === 'system' && (
          <p className="pf-lockline">
            <MonitorSmartphone size={14} aria-hidden />
            Segue o tema do aparelho. Agora ele está no modo {sistemaClaro ? 'claro' : 'escuro'}.
          </p>
        )}
      </main>
      <ScrollRestoration />
    </div>
  )
}
